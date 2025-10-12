import subprocess
import json
import requests
from datetime import datetime, timedelta
from bs4 import BeautifulSoup

print("=" * 60)
print("🚀 PAWGANIZER - FETCHING ALL EVENTS FROM 4 SOURCES")
print("=" * 60)

# Calculate date range (next 7 days)
start_date = datetime.now()
end_date = start_date + timedelta(days=7)

print(f"\n📅 Fetching events from {start_date.strftime('%Y-%m-%d')} to {end_date.strftime('%Y-%m-%d')}")
print()

# ============================================
# SOURCE 1: NEU CALENDAR API
# ============================================
print("1️⃣ Fetching NEU Calendar events...")

try:
    url = "https://calendar.northeastern.edu/api/2/events"
    params = {"days": 7, "pp": 100}
    
    response = requests.get(url, params=params)
    data = response.json()
    
    neu_events = []
    for item in data['events']:
        event_data = item['event']
        instance = event_data['event_instances'][0]['event_instance']
        event_types = event_data.get('filters', {}).get('event_types', [])
        event_type = event_types[0]['name'] if event_types else 'General'
        
        neu_events.append({
            'id': str(event_data['id']),
            'title': event_data['title'],
            'description': event_data['description_text'][:200] + '...' if event_data['description_text'] else '',
            'start': instance['start'],
            'end': instance.get('end'),
            'location': event_data['location_name'] or event_data['location'] or 'TBD',
            'photo_url': event_data['photo_url'],
            'event_type': event_type,
            'event_url': event_data['localist_url'],
            'source': 'NEU Calendar'
        })
    
    print(f"   ✅ Got {len(neu_events)} events")
    
except Exception as e:
    print(f"   ❌ Error: {e}")
    neu_events = []

# ============================================
# SOURCE 2: KHOURY CS
# ============================================
print("\n2️⃣ Fetching Khoury CS events...")

try:
    url = "https://www.khoury.northeastern.edu/events/"
    response = requests.get(url)
    soup = BeautifulSoup(response.content, 'html.parser')
    
    script_tags = soup.find_all('script', type='application/ld+json')
    khoury_events = []
    
    for script in script_tags:
        try:
            data = json.loads(script.string)
            if '@graph' in data:
                for item in data['@graph']:
                    if item.get('@type') == 'Event':
                        # Check if event is in next 7 days
                        event_start_str = item.get('startDate', '')
                        if event_start_str:
                            try:
                                event_start = datetime.fromisoformat(event_start_str.replace('Z', '+00:00'))
                                # Remove timezone for comparison
                                event_start_naive = event_start.replace(tzinfo=None)
                                
                                if start_date <= event_start_naive <= end_date:
                                    event = {
                                        'id': f"khoury_{len(khoury_events)}",
                                        'title': item.get('name', 'Untitled'),
                                        'description': item.get('description', '')[:200] + '...' if item.get('description') else '',
                                        'start': event_start_str,
                                        'end': item.get('endDate'),
                                        'location': item.get('location', {}).get('name', '') if isinstance(item.get('location'), dict) else '',
                                        'photo_url': '',
                                        'event_type': 'Computer Science',
                                        'event_url': item.get('url', ''),
                                        'source': 'Khoury College'
                                    }
                                    khoury_events.append(event)
                            except:
                                pass
        except:
            continue
    
    print(f"   ✅ Got {len(khoury_events)} events")
    
except Exception as e:
    print(f"   ❌ Error: {e}")
    khoury_events = []

# ============================================
# SOURCE 3: CAREER SERVICES API
# ============================================
print("\n3️⃣ Fetching Career Services events...")

try:
    curl_command = [
        'curl', '-s',
        'https://careers.northeastern.edu/wp-json/tribe/events/v1/events?per_page=100'
    ]
    
    result = subprocess.run(curl_command, capture_output=True, text=True)
    data = json.loads(result.stdout)
    
    career_events = []
    for event_data in data['events']:
        # Check if event is in next 7 days
        event_start = datetime.strptime(event_data['start_date'], '%Y-%m-%d %H:%M:%S')
        
        if start_date <= event_start <= end_date:
            categories = event_data.get('categories', [])
            category = categories[0]['name'] if categories else 'Career Development'
            
            career_events.append({
                'id': f"career_{event_data['id']}",
                'title': event_data['title'],
                'description': event_data.get('description', '')[:200] + '...' if event_data.get('description') else '',
                'start': event_data['start_date'],
                'end': event_data.get('end_date'),
                'location': 'Check event page',
                'photo_url': '',
                'event_type': category,
                'event_url': event_data['url'],
                'source': 'Career Services'
            })
    
    print(f"   ✅ Got {len(career_events)} events")
    
except Exception as e:
    print(f"   ❌ Error: {e}")
    career_events = []

# ============================================
# SOURCE 4: SPIRITUAL LIFE & WELLNESS
# ============================================
print("\n4️⃣ Fetching Spiritual Life events...")

try:
    curl_command = [
        'curl', '-s',
        'https://spirituallife.northeastern.edu/wp-json/tribe/events/v1/events?per_page=50'
    ]
    
    result = subprocess.run(curl_command, capture_output=True, text=True)
    data = json.loads(result.stdout)
    
    spiritual_events = []
    for event_data in data['events']:
        # Check if event is in next 7 days
        event_start = datetime.strptime(event_data['start_date'], '%Y-%m-%d %H:%M:%S')
        
        if start_date <= event_start <= end_date:
            spiritual_events.append({
                'id': f"spiritual_{event_data['id']}",
                'title': event_data['title'],
                'description': event_data.get('description', '')[:200] + '...' if event_data.get('description') else '',
                'start': event_data['start_date'],
                'end': event_data.get('end_date'),
                'location': event_data.get('venue', {}).get('venue', 'Sacred Space') if event_data.get('venue') else 'Sacred Space',
                'photo_url': event_data.get('image', {}).get('url', '') if event_data.get('image') else '',
                'event_type': 'Wellness & Spirituality',
                'event_url': event_data['url'],
                'source': 'Spiritual Life'
            })
    
    print(f"   ✅ Got {len(spiritual_events)} events")
    
except Exception as e:
    print(f"   ❌ Error: {e}")
    spiritual_events = []

# ============================================
# COMBINE ALL SOURCES
# ============================================
print("\n" + "=" * 60)
print("📊 SUMMARY - NEXT 7 DAYS")
print("=" * 60)

all_events = neu_events + khoury_events + career_events + spiritual_events

print(f"NEU Calendar:        {len(neu_events)} events")
print(f"Khoury CS:           {len(khoury_events)} events")
print(f"Career Services:     {len(career_events)} events")
print(f"Spiritual Life:      {len(spiritual_events)} events")
print(f"\n🎉 TOTAL:            {len(all_events)} events")

# Save combined file
with open('all_events.json', 'w') as f:
    json.dump(all_events, f, indent=2)

print("\n💾 Saved to all_events.json")
print("✅ Ready for frontend integration!")
print("\n" + "=" * 60)
print("\n🎊 DATA COLLECTION COMPLETE!")
print("Next step: Give all_events.json to your frontend team")
print("=" * 60)