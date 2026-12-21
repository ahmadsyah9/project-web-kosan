#!/bin/bash

API="http://localhost:3000/api/v1"

echo "=== Test Sewa -> Tagihan Auto-Creation ==="

# Use existing kamar 1 and create Sewa directly (bypass booking)
PENYEWA_ID=25  # from previous test run
KAMAR_ID=1

# 1. Create Sewa directly
echo -e "\n1. Create Sewa (akan auto-create Tagihan)..."
SEWA=$(curl -s -X POST $API/sewa \
  -H "Content-Type: application/json" \
  -d '{
    "userId":'$PENYEWA_ID',
    "kamarId":'$KAMAR_ID',
    "tanggalMulai":"2027-02-01T00:00:00Z",
    "tanggalSelesai":"2027-03-01T00:00:00Z"
  }')
echo "$SEWA"
SEWA_ID=$(echo "$SEWA" | grep -o '"id":[0-9]*' | head -1 | cut -d':' -f2)
echo "Sewa ID: $SEWA_ID"

# 2. Get penyewa token (for checking my-sewa)
echo -e "\n2. Register Penyewa untuk check data..."
TS=$(date +%s%N | cut -b1-13)
REGISTER=$(curl -s -X POST $API/user/register \
  -H "Content-Type: application/json" \
  -d "{\"nama\":\"Penyewa Check\",\"email\":\"penyewa.check.${TS}@test.com\",\"password\":\"password123\"}")
PENYEWA_TOKEN=$(echo "$REGISTER" | grep -o '"token":"[^"]*' | cut -d'"' -f4)
NEW_PENYEWA_ID=$(echo "$REGISTER" | grep -o '"id":[0-9]*' | head -1 | cut -d':' -f2)
echo "New Penyewa ID: $NEW_PENYEWA_ID"
echo "New Penyewa Token: $PENYEWA_TOKEN"

# 3. Update profile
echo -e "\n3. Update New Penyewa Profile..."
curl -s -X PUT $API/user/profile \
  -H "Content-Type: application/json" \
  -H "Authorization: Bearer $PENYEWA_TOKEN" \
  -d '{
    "nama":"Penyewa Check",
    "noHp":"081234567890",
    "noKtp":"1234567890123456",
    "alamat":"Jl. Test 123"
  }' | head -c 200
echo ""

# 4. Create Sewa for new penyewa
echo -e "\n4. Create Sewa for new Penyewa (akan auto-create Tagihan)..."
SEWA2=$(curl -s -X POST $API/sewa \
  -H "Content-Type: application/json" \
  -d '{
    "userId":'$NEW_PENYEWA_ID',
    "kamarId":4,
    "tanggalMulai":"2027-02-01T00:00:00Z",
    "tanggalSelesai":"2027-03-01T00:00:00Z"
  }')
echo "$SEWA2"
SEWA2_ID=$(echo "$SEWA2" | grep -o '"id":[0-9]*' | head -1 | cut -d':' -f2)
echo "Sewa2 ID: $SEWA2_ID"

# 5. Check Sewa via my-sewa
echo -e "\n5. Check Sewa via /sewa/my-sewa..."
curl -s -X GET "$API/sewa/my-sewa" \
  -H "Authorization: Bearer $PENYEWA_TOKEN" | head -c 400
echo ""

# 6. Check Tagihan via my-tagihan
echo -e "\n6. Check Tagihan via /tagihan/my-tagihan..."
curl -s -X GET "$API/tagihan/my-tagihan" \
  -H "Authorization: Bearer $PENYEWA_TOKEN" | head -c 400
echo ""

echo -e "\n=== Workflow Test Complete ==="
