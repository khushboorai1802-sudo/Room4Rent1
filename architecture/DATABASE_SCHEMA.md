# StayEase Database Schema (MongoDB)

## Users Collection
```json
{
  "_id": "ObjectId",
  "mobile": "String (Unique)",
  "name": "String",
  "email": "String",
  "role": "Enum ['user', 'owner', 'admin']",
  "city": "String",
  "profilePic": "String (S3 URL)",
  "isVerified": "Boolean",
  "createdAt": "Timestamp",
  "updatedAt": "Timestamp"
}
```

## Listings Collection
```json
{
  "_id": "ObjectId",
  "ownerId": "ObjectId (Ref: Users)",
  "title": "String",
  "description": "String",
  "type": "Enum ['PG', 'Flat', 'Hostel', 'Studio']",
  "price": "Number",
  "location": {
    "type": "Point",
    "coordinates": [longitude, latitude],
    "address": "String",
    "city": "String"
  },
  "images": ["String (S3 URLs)"],
  "amenities": ["String"],
  "status": "Enum ['pending', 'approved', 'rejected']",
  "urgencyTag": "String",
  "rating": "Number",
  "reviewCount": "Number",
  "createdAt": "Timestamp"
}
```

## Reviews Collection
```json
{
  "_id": "ObjectId",
  "listingId": "ObjectId (Ref: Listings)",
  "userId": "ObjectId (Ref: Users)",
  "userName": "String",
  "rating": "Number",
  "comment": "String",
  "createdAt": "Timestamp"
}
```

## Bookings Collection
```json
{
  "_id": "ObjectId",
  "userId": "ObjectId (Ref: Users)",
  "listingId": "ObjectId (Ref: Listings)",
  "ownerId": "ObjectId (Ref: Users)",
  "moveInDate": "Date",
  "amount": "Number",
  "status": "Enum ['pending', 'confirmed', 'cancelled', 'completed']",
  "paymentId": "String (Razorpay Ref)",
  "createdAt": "Timestamp"
}
```

## Chats Collection
```json
{
  "_id": "ObjectId",
  "roomId": "String (listingId_userId)",
  "participants": ["ObjectId (Ref: Users)"],
  "messages": [
    {
      "senderId": "ObjectId",
      "text": "String",
      "timestamp": "Timestamp"
    }
  ]
}
```
