#!/bin/bash

API="http://localhost:3000/api/v1"

echo "=== Test Complete Workflow: Booking -> Sewa -> Tagihan ==="

# 1. Register penyewa (akan dapat user id 17)
echo -e "\n1. Register Penyewa..."
TS=$(date +%s%N | cut -b1-13)
REGISTER=$(curl -s -X POST $API/user/register \
  -H "Content-Type: application/json" \
  -d "{\"nama\":\"Penyewa Baru\",\"email\":\"penyewa.baru.${TS}@test.com\",\"password\":\"password123\"}")
echo "$REGISTER"
PENYEWA_TOKEN=$(echo "$REGISTER" | grep -o '"token":"[^"]*' | cut -d'"' -f4)
echo "Penyewa Token: $PENYEWA_TOKEN"

# 2a. Update penyewa profile (lengkapi data diri)
echo -e "\n2a. Update Penyewa Profile..."
PROFILE=$(curl -s -X PUT $API/user/profile \
  -H "Content-Type: application/json" \
  -H "Authorization: Bearer $PENYEWA_TOKEN" \
  -d '{
    "nama":"Penyewa Baru",
    "noHp":"081234567890",
    "noKtp":"1234567890123456",
    "alamat":"Jl. Merdeka 123, Jakarta"
  }')
echo "$PROFILE"

# 2b. Create booking (kamar 1 yang sudah TERISI - pun jadi)
echo -e "\n2b. Create Booking for Room 1..."
BOOKING=$(curl -s -X POST $API/booking \
  -H "Content-Type: application/json" \
  -H "Authorization: Bearer $PENYEWA_TOKEN" \
  -d '{
    "kamarId":1,
    "tanggalMasuk":"2027-01-01T00:00:00Z",
    "durasiButlan":1
  }')
echo "$BOOKING"
BOOKING_ID=$(echo "$BOOKING" | grep -o '"id":[0-9]*' | head -1 | cut -d':' -f2)
echo "Booking ID: $BOOKING_ID"

# 3. Create ADMIN user to approve booking
echo -e "\n3. Register Admin..."
TS2=$(date +%s%N | cut -b1-13)
ADMIN=$(curl -s -X POST $API/user/register \
  -H "Content-Type: application/json" \
  -d "{\"nama\":\"Admin Test\",\"email\":\"admin.${TS2}@test.com\",\"password\":\"password123\"}")
echo "$ADMIN"
ADMIN_TOKEN=$(echo "$ADMIN" | grep -o '"token":"[^"]*' | cut -d'"' -f4)
ADMIN_ID=$(echo "$ADMIN" | grep -o '"id":[0-9]*' | head -1 | cut -d':' -f2)
echo "Admin Token: $ADMIN_TOKEN"
echo "Admin ID: $ADMIN_ID"

# 4. Promote admin user to ADMIN role (create first admin)
echo -e "\n4. Promote Admin to ADMIN role..."
PROMOTE=$(curl -s -X PUT "$API/user/$ADMIN_ID/promote-admin" \
  -H "Content-Type: application/json" \
  -H "Authorization: Bearer $ADMIN_TOKEN")
echo "$PROMOTE"

# 5. Admin approve booking (akan auto-create Sewa dan Tagihan)
echo -e "\n5. Admin Approve Booking..."
APPROVE=$(curl -s -X PUT $API/booking/$BOOKING_ID/approve \
  -H "Content-Type: application/json" \
  -H "Authorization: Bearer $ADMIN_TOKEN")
echo "$APPROVE"

# 5. Check Sewa created
echo -e "\n6. Check Sewa with Penyewa Token..."
SEWA=$(curl -s -X GET "$API/sewa/my-sewa" \
  -H "Authorization: Bearer $PENYEWA_TOKEN")
echo "$SEWA"

# 6. Check Tagihan created
echo -e "\n7. Check Tagihan with Penyewa Token..."
TAGIHAN=$(curl -s -X GET "$API/tagihan/my-tagihan" \
  -H "Authorization: Bearer $PENYEWA_TOKEN")
echo "$TAGIHAN"

echo -e "\n=== Workflow Test Complete ==="
