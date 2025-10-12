from flask import Flask, request, jsonify
from flask_cors import CORS
import json
import os
from datetime import datetime
from groq import Groq

app = Flask(__name__)
CORS(app)

# Groq Configuration
GROQ_API_KEY = os.getenv('GROQ_API_KEY', 'gsk_your_key_here')
groq_client = Groq(api_key=GROQ_API_KEY)

def load_events():
    """Load ALL events from any file matching *_events.json pattern"""
    all_events = []
    try:
        files = os.listdir('.')
        event_files = [f for f in files if f.endswith('_events.json')]
        
        for filename in event_files:
            try:
                with open(filename, 'r', encoding='utf-8') as f:
                    data = json.load(f)
                    events_list = []
                    
                    if 'events' in data:
                        events_list = data['events']
                    elif isinstance(data, list):
                        events_list = data
                    elif isinstance(data, dict) and 'title' in data:
                        events_list = [data]
                    
                    for event in events_list:
                        all_events.append({
                            'title': event.get('title', 'Untitled Event'),
                            'description': event.get('description', ''),
                            'start': event.get('start', ''),
                            'end': event.get('end', ''),
                            'location': event.get('location', 'N/A'),
                            'category': event.get('category', filename.replace('_events.json', '')),
                            'type': 'event',
                            'source_file': filename
                        })
            except Exception as e:
                print(f"Error loading {filename}: {e}")
        
        return all_events
    except Exception as e:
        print(f"Error scanning directory: {e}")
        return []

def load_user_data():
    """Load user schedule from user.json"""
    try:
        with open('user.json', 'r', encoding='utf-8') as f:
            return json.load(f)
    except Exception as e:
        print(f"Error loading user.json: {e}")
        return {"classes": [], "assignments": [], "office_hours": [], "ta_hours": []}

def parse_datetime(date_str, time_str=None):
    """Parse various date/time formats"""
    try:
        if not date_str:
            return None
        if 'T' in str(date_str):
            dt = datetime.fromisoformat(str(date_str).replace('Z', ''))
            if dt.tzinfo is not None:
                dt = dt.replace(tzinfo=None)
            return dt
        elif time_str:
            return datetime.strptime(f"{date_str} {time_str}", "%Y-%m-%d %H:%M")
        else:
            return datetime.strptime(str(date_str), "%Y-%m-%d")
    except Exception:
        return None

def calculate_time_info(date_str, time_str=None):
    """Calculate time remaining and urgency"""
    dt = parse_datetime(date_str, time_str)
    if not dt:
        return {"status": "unknown", "days_left": None, "hours_left": None, "formatted_date": "Date not available"}
    
    now = datetime.now()
    if dt.tzinfo is not None:
        dt = dt.replace(tzinfo=None)
    if now.tzinfo is not None:
        now = now.replace(tzinfo=None)
    
    try:
        delta = dt - now
        days_left = delta.days
        hours_left = delta.total_seconds() / 3600
        
        if days_left < 0:
            status = "overdue"
        elif hours_left < 24:
            status = "due today"
        elif days_left <= 2:
            status = "urgent"
        elif days_left <= 7:
            status = "this week"
        else:
            status = "upcoming"
        
        return {
            "status": status,
            "days_left": days_left,
            "hours_left": round(hours_left, 1),
            "formatted_date": dt.strftime("%B %d, %Y at %I:%M %p")
        }
    except Exception:
        return {"status": "unknown", "days_left": None, "hours_left": None, "formatted_date": str(dt)}

def prepare_context_for_ai():
    """Prepare all data for AI analysis"""
    events = load_events()
    user_data = load_user_data()
    today = datetime.now()
    
    processed_events = []
    for event in events:
        start_dt = parse_datetime(event['start'])
        if start_dt:
            time_info = calculate_time_info(event['start'])
            processed_events.append({
                'title': event['title'],
                'description': event['description'],
                'start': event['start'],
                'end': event['end'],
                'location': event['location'],
                'category': event.get('category', 'general'),
                'time_info': time_info
            })
    
    processed_assignments = []
    for assignment in user_data.get('assignments', []):
        time_info = calculate_time_info(assignment.get('due_date'), assignment.get('due_time', '23:59'))
        processed_assignments.append({
            'title': assignment.get('title'),
            'course': assignment.get('course'),
            'due_date': assignment.get('due_date'),
            'priority': assignment.get('priority'),
            'estimated_hours': assignment.get('estimated_hours'),
            'time_info': time_info
        })
    
    context = {
        'current_date': today.strftime("%A, %B %d, %Y"),
        'current_time': today.strftime("%I:%M %p"),
        'personal_info': user_data.get('personal_info', {}),
        'all_events': processed_events[:20],
        'assignments': processed_assignments,
        'all_classes': user_data.get('classes', []),
        'preferences': user_data.get('preferences', {}),
        'goals': user_data.get('goals', {})
    }
    
    return context

def ask_ai(user_question, context):
    """Send question to Groq AI"""
    prompt = f"""You are TimeWise AI, a helpful time management assistant for students.

Current: {context['current_date']} at {context['current_time']}

Student: {json.dumps(context.get('personal_info', {}), indent=2)}
Assignments: {json.dumps(context['assignments'][:5], indent=2)}
Events: {json.dumps(context['all_events'][:5], indent=2)}

Question: {user_question}

Provide clear, actionable advice with emojis:"""

    try:
        chat_completion = groq_client.chat.completions.create(
            messages=[
                {"role": "system", "content": "You are a helpful student time management assistant."},
                {"role": "user", "content": prompt}
            ],
            model="llama-3.3-70b-versatile",  
            temperature=0.7,
            max_tokens=1024,
        )
        return chat_completion.choices[0].message.content
    except Exception as e:
        return f"❌ AI Error: {str(e)}"

@app.route('/chat', methods=['POST'])
def chat():
    data = request.json
    user_message = data.get('message', '')
    if not user_message.strip():
        return jsonify({'response': 'Please ask me something! 😊'})
    context = prepare_context_for_ai()
    ai_response = ask_ai(user_message, context)
    return jsonify({'response': ai_response})

@app.route('/quick/today', methods=['GET'])
def quick_today():
    context = prepare_context_for_ai()
    ai_response = ask_ai("What's my schedule for today?", context)
    return jsonify({'response': ai_response})

@app.route('/quick/deadlines', methods=['GET'])
def quick_deadlines():
    context = prepare_context_for_ai()
    ai_response = ask_ai("What are my urgent deadlines?", context)
    return jsonify({'response': ai_response})

@app.route('/quick/week', methods=['GET'])
def quick_week():
    context = prepare_context_for_ai()
    ai_response = ask_ai("Overview of my week?", context)
    return jsonify({'response': ai_response})

@app.route('/quick/priorities', methods=['GET'])
def quick_priorities():
    context = prepare_context_for_ai()
    ai_response = ask_ai("What should be my top 3 priorities?", context)
    return jsonify({'response': ai_response})

@app.route('/quick/events', methods=['GET'])
def quick_events():
    context = prepare_context_for_ai()
    ai_response = ask_ai("Show my upcoming events by category.", context)
    return jsonify({'response': ai_response})

@app.route('/quick/help', methods=['GET'])
def quick_help():
    context = prepare_context_for_ai()
    ai_response = ask_ai("Which office hours should I attend?", context)
    return jsonify({'response': ai_response})

@app.route('/analyze', methods=['POST'])
def deep_analyze():
    context = prepare_context_for_ai()
    ai_response = ask_ai("Comprehensive analysis with 3-day action plan.", context)
    return jsonify({'response': ai_response})

@app.route('/health', methods=['GET'])
def health():
    return jsonify({"status": "ok", "ai": "Groq Llama 3.1", "timestamp": datetime.now().isoformat()})

if __name__ == '__main__':
    print("\n🤖 TimeWise AI - Groq/Llama 3.1")
    print("🌐 http://localhost:5001\n")
    app.run(host='0.0.0.0', port=5001, debug=True)