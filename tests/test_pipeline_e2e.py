import pytest
import requests


def test_homepage_status():
    # Simple integration test to verify the app is running
    response = requests.get("http://localhost:3000")
    assert response.status_code == 200
