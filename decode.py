from pyais import decode
import re
import sqlite3
from datetime import datetime

# database banao
conn = sqlite3.connect("ais_data.db")
cursor = conn.cursor()

cursor.execute('''
    CREATE TABLE IF NOT EXISTS vessels (
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        timestamp TEXT,
        mmsi TEXT,
        msg_type INTEGER,
        speed REAL,
        lat REAL,
        lon REAL,
        course REAL,
        heading INTEGER,
        status INTEGER
    )
''')
conn.commit()

count = 0

with open("ais_raw.log", "r") as f:
    for line in f:
        # timestamp nikalo line se
        time_match = re.search(r'\[(.+?)\]', line)
        nmea_match = re.search(r'(!AIVDM.*)', line.strip())
        
        if not nmea_match:
            continue
            
        timestamp = time_match.group(1) if time_match else str(datetime.now())
        nmea = nmea_match.group(1)
        
        try:
            decoded = decode(nmea)
            data = decoded.asdict()
            
            # sirf position messages lo (type 1,2,3)
            if data.get('msg_type') in [1, 2, 3]:
                cursor.execute('''
                    INSERT INTO vessels (timestamp, mmsi, msg_type, speed, lat, lon, course, heading, status)
                    VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)
                ''', (
                    timestamp,
                    str(data.get('mmsi', '')),
                    data.get('msg_type'),
                    data.get('speed'),
                    data.get('lat'),
                    data.get('lon'),
                    data.get('course'),
                    data.get('heading'),
                    data.get('status')
                ))
                count += 1
        except:
            continue

conn.commit()
conn.close()

print(f"Database mein daala: {count} records")
print("File: ais_data.db ready!")