# Test the API Gateway endpoint
# Replace YOUR_API_ID with your actual API Gateway ID

# Example URL format: https://YOUR_API_ID.execute-api.us-east-1.amazonaws.com/dev/signup

# Test with curl (built-in Windows tool)
curl -X POST https://YOUR_API_ID.execute-api.us-east-1.amazonaws.com/dev/signup ^
  -H "Content-Type: application/json" ^
  -d "{\"name\":\"API Test User\",\"username\":\"TEST001\",\"studentId\":\"TEST001\",\"email\":\"api@example.com\",\"password\":\"Password123\",\"phone\":\"1111111111\"}"
