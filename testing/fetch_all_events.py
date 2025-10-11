import subprocess
import json
from datetime import datetime, timedelta

print("=" * 60)
print("🚀 FETCHING ALL EVENTS FROM 3 SOURCES")
print("=" * 60)

# Calculate date range (next 2 weeks)
start_date = datetime.now()
end_date = start_date + timedelta(days=7)

print(f"\n📅 Fetching events from {start_date.strftime('%Y-%m-%d')} to {end_date.strftime('%Y-%m-%d')}")
print()

# ============================================
# SOURCE 1: NEU CALENDAR API
# ============================================
print("1️⃣ Fetching NEU Calendar events...")

try:
    import requests
    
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
            'id': event_data['id'],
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
    from bs4 import BeautifulSoup
    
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
                        event = {
                            'id': f"khoury_{len(khoury_events)}",
                            'title': item.get('name', 'Untitled'),
                            'description': item.get('description', '')[:200] + '...' if item.get('description') else '',
                            'start': item.get('startDate', ''),
                            'end': item.get('endDate'),
                            'location': item.get('location', {}).get('name', '') if isinstance(item.get('location'), dict) else '',
                            'photo_url': '',
                            'event_type': 'Computer Science',
                            'event_url': item.get('url', ''),
                            'source': 'Khoury College'
                        }
                        khoury_events.append(event)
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
    # Use curl via subprocess (bypasses 403 error)
    curl_command = [
        'curl', '-s',
        f'https://careers.northeastern.edu/wp-json/tribe/events/v1/events?per_page=100'
    ]
    
    result = subprocess.run(curl_command, capture_output=True, text=True)
    data = json.loads(result.stdout)
    
    career_events = []
    for event_data in data['events']:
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
# COMBINE ALL SOURCES
# ============================================
print("\n" + "=" * 60)
print("📊 SUMMARY")
print("=" * 60)

all_events = neu_events + khoury_events + career_events

print(f"NEU Calendar:     {len(neu_events)} events")
print(f"Khoury CS:        {len(khoury_events)} events")
print(f"Career Services:  {len(career_events)} events")
print(f"\n🎉 TOTAL:         {len(all_events)} events")

# Save combined file
with open('all_events.json', 'w') as f:
    json.dump(all_events, f, indent=2)

print("\n💾 Saved to all_events.json")
print("✅ Ready for frontend integration!")
print("\n" + "=" * 60)