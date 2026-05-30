import requests
import os

url = 'http://localhost:5000/train'
file_path = 'sample.csv'
target = 'target'

with open(file_path, 'rb') as f:
    files = {'file': f}
    data = {'target': target}
    response = requests.post(url, files=files, data=data)
    print(f"Status Code: {response.status_code}")
    print(f"Response Body: {response.text}")
