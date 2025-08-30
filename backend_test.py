import requests
import sys
import json
from datetime import datetime

class MangroveWatchAPITester:
    def __init__(self, base_url="https://mangroveshield.preview.emergentagent.com/api"):
        self.base_url = base_url
        self.citizen_token = None
        self.authority_token = None
        self.tests_run = 0
        self.tests_passed = 0
        self.incident_id = None

    def run_test(self, name, method, endpoint, expected_status, data=None, token=None):
        """Run a single API test"""
        url = f"{self.base_url}/{endpoint}"
        headers = {'Content-Type': 'application/json'}
        if token:
            headers['Authorization'] = f'Bearer {token}'

        self.tests_run += 1
        print(f"\n🔍 Testing {name}...")
        
        try:
            if method == 'GET':
                response = requests.get(url, headers=headers)
            elif method == 'POST':
                response = requests.post(url, json=data, headers=headers)
            elif method == 'PUT':
                response = requests.put(url, json=data, headers=headers)

            success = response.status_code == expected_status
            if success:
                self.tests_passed += 1
                print(f"✅ Passed - Status: {response.status_code}")
                try:
                    return success, response.json()
                except:
                    return success, {}
            else:
                print(f"❌ Failed - Expected {expected_status}, got {response.status_code}")
                try:
                    print(f"Response: {response.json()}")
                except:
                    print(f"Response text: {response.text}")
                return False, {}

        except Exception as e:
            print(f"❌ Failed - Error: {str(e)}")
            return False, {}

    def test_health_check(self):
        """Test basic health endpoints"""
        print("\n=== HEALTH CHECK TESTS ===")
        self.run_test("API Root", "GET", "", 200)
        self.run_test("Health Check", "GET", "health", 200)

    def test_authentication(self):
        """Test authentication endpoints"""
        print("\n=== AUTHENTICATION TESTS ===")
        
        # Test citizen login
        success, response = self.run_test(
            "Citizen Login",
            "POST",
            "auth/login",
            200,
            data={"email": "citizen@demo.com", "password": "password123"}
        )
        if success and 'token' in response:
            self.citizen_token = response['token']
            print(f"✅ Citizen token obtained")
        
        # Test authority login
        success, response = self.run_test(
            "Authority Login",
            "POST",
            "auth/login",
            200,
            data={"email": "authority@demo.com", "password": "password123"}
        )
        if success and 'token' in response:
            self.authority_token = response['token']
            print(f"✅ Authority token obtained")

        # Test invalid login
        self.run_test(
            "Invalid Login",
            "POST",
            "auth/login",
            401,
            data={"email": "invalid@test.com", "password": "wrongpass"}
        )

    def test_user_profile(self):
        """Test user profile endpoints"""
        print("\n=== USER PROFILE TESTS ===")
        
        if self.citizen_token:
            success, response = self.run_test(
                "Get Citizen Profile",
                "GET",
                "user/profile",
                200,
                token=self.citizen_token
            )
            if success:
                print(f"✅ Citizen profile: {response.get('user', {}).get('username', 'N/A')}")

        if self.authority_token:
            success, response = self.run_test(
                "Get Authority Profile",
                "GET",
                "user/profile",
                200,
                token=self.authority_token
            )
            if success:
                print(f"✅ Authority profile: {response.get('user', {}).get('username', 'N/A')}")

    def test_incident_reporting(self):
        """Test incident reporting functionality"""
        print("\n=== INCIDENT REPORTING TESTS ===")
        
        if not self.citizen_token:
            print("❌ No citizen token available for incident testing")
            return

        # Create incident
        incident_data = {
            "type": "illegal_cutting",
            "severity": "high",
            "title": "Test Illegal Cutting Report",
            "description": "This is a test incident report for illegal mangrove cutting",
            "location_lat": 25.7617,
            "location_lng": -80.1918,
            "location_name": "Miami, FL",
            "tags": ["urgent", "test"],
            "impact_area": 0.5,
            "trees_affected": 10
        }

        success, response = self.run_test(
            "Create Incident",
            "POST",
            "incidents",
            200,
            data=incident_data,
            token=self.citizen_token
        )
        
        if success and 'incident_id' in response:
            self.incident_id = response['incident_id']
            print(f"✅ Incident created with ID: {self.incident_id}")

        # Test image upload
        if self.incident_id:
            image_data = "data:image/jpeg;base64,/9j/4AAQSkZJRgABAQEAYABgAAD/2wBDAAEBAQEBAQEBAQEBAQEBAQEBAQEBAQEBAQEBAQEBAQEBAQEBAQEBAQEBAQEBAQEBAQEBAQEBAQEBAQEBAQEBAQH/2wBDAQEBAQEBAQEBAQEBAQEBAQEBAQEBAQEBAQEBAQEBAQEBAQEBAQEBAQEBAQEBAQEBAQEBAQEBAQEBAQEBAQEBAQH/wAARCAABAAEDASIAAhEBAxEB/8QAFQABAQAAAAAAAAAAAAAAAAAAAAv/xAAUEAEAAAAAAAAAAAAAAAAAAAAA/8QAFQEBAQAAAAAAAAAAAAAAAAAAAAX/xAAUEQEAAAAAAAAAAAAAAAAAAAAA/9oADAMBAAIRAxEAPwA/wA=="
            
            success, response = self.run_test(
                "Upload Incident Image",
                "POST",
                f"incidents/{self.incident_id}/upload-image",
                200,
                data={"image_data": image_data},
                token=self.citizen_token
            )

    def test_incidents_retrieval(self):
        """Test incident retrieval endpoints"""
        print("\n=== INCIDENT RETRIEVAL TESTS ===")
        
        # Get all incidents
        self.run_test("Get All Incidents", "GET", "incidents", 200)
        
        # Get incidents with filters
        self.run_test("Get Pending Incidents", "GET", "incidents?status=pending", 200)
        self.run_test("Get Illegal Cutting Incidents", "GET", "incidents?type=illegal_cutting", 200)
        
        # Get map data
        self.run_test("Get Map Incidents", "GET", "incidents/map", 200)

    def test_gamification(self):
        """Test gamification features"""
        print("\n=== GAMIFICATION TESTS ===")
        
        # Test leaderboard
        self.run_test("Get Leaderboard", "GET", "leaderboard", 200)
        self.run_test("Get Weekly Leaderboard", "GET", "leaderboard?period=weekly", 200)
        
        # Test badges
        self.run_test("Get Available Badges", "GET", "badges", 200)

    def test_dashboard_stats(self):
        """Test dashboard statistics"""
        print("\n=== DASHBOARD STATS TESTS ===")
        
        if self.citizen_token:
            self.run_test(
                "Get Citizen Dashboard Stats",
                "GET",
                "stats/dashboard",
                200,
                token=self.citizen_token
            )

        if self.authority_token:
            self.run_test(
                "Get Authority Stats",
                "GET",
                "stats/authority",
                200,
                token=self.authority_token
            )

    def test_authority_functions(self):
        """Test authority-specific functions"""
        print("\n=== AUTHORITY FUNCTIONS TESTS ===")
        
        if not self.authority_token:
            print("❌ No authority token available for authority testing")
            return

        if self.incident_id:
            # Test incident verification
            success, response = self.run_test(
                "Verify Incident",
                "PUT",
                f"incidents/{self.incident_id}/verify",
                200,
                data={"verified": True},
                token=self.authority_token
            )

    def test_unauthorized_access(self):
        """Test unauthorized access scenarios"""
        print("\n=== UNAUTHORIZED ACCESS TESTS ===")
        
        # Test accessing protected endpoints without token
        self.run_test("Unauthorized Profile Access", "GET", "user/profile", 401)
        self.run_test("Unauthorized Dashboard Stats", "GET", "stats/dashboard", 401)
        
        # Test citizen trying to access authority functions
        if self.citizen_token and self.incident_id:
            self.run_test(
                "Citizen Trying Authority Function",
                "PUT",
                f"incidents/{self.incident_id}/verify",
                403,
                data={"verified": True},
                token=self.citizen_token
            )

def main():
    print("🌳 Community Mangrove Watch API Testing Suite")
    print("=" * 50)
    
    tester = MangroveWatchAPITester()
    
    # Run all test suites
    tester.test_health_check()
    tester.test_authentication()
    tester.test_user_profile()
    tester.test_incident_reporting()
    tester.test_incidents_retrieval()
    tester.test_gamification()
    tester.test_dashboard_stats()
    tester.test_authority_functions()
    tester.test_unauthorized_access()
    
    # Print final results
    print(f"\n{'='*50}")
    print(f"📊 FINAL RESULTS")
    print(f"{'='*50}")
    print(f"Tests Run: {tester.tests_run}")
    print(f"Tests Passed: {tester.tests_passed}")
    print(f"Tests Failed: {tester.tests_run - tester.tests_passed}")
    print(f"Success Rate: {(tester.tests_passed/tester.tests_run*100):.1f}%")
    
    if tester.tests_passed == tester.tests_run:
        print("🎉 All tests passed! API is working correctly.")
        return 0
    else:
        print("⚠️  Some tests failed. Check the output above for details.")
        return 1

if __name__ == "__main__":
    sys.exit(main())