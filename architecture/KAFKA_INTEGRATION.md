# StayEase Kafka Integration Example

## Overview
We use Apache Kafka for asynchronous communication between microservices to ensure high availability and eventual consistency.

## Topics
* `booking_created`: Published by Booking Service when a user initiates a booking.
* `payment_success`: Published by Payment Service after Razorpay webhook confirmation.
* `listing_approved`: Published by Admin Service when a property is verified.

## Example: Booking Notification Flow

### 1. Producer (Booking Service)
```javascript
const { Kafka } = require('kafkajs');

const kafka = new Kafka({ clientId: 'booking-service', brokers: ['kafka:9092'] });
const producer = kafka.producer();

async function createBooking(bookingData) {
  // Save to MongoDB
  const booking = await Booking.create(bookingData);
  
  // Publish Event
  await producer.send({
    topic: 'booking_created',
    messages: [
      { value: JSON.stringify({ bookingId: booking._id, userId: booking.userId, ownerId: booking.ownerId }) }
    ],
  });
}
```

### 2. Consumer (Notification Service)
```javascript
const consumer = kafka.consumer({ groupId: 'notification-group' });

async function run() {
  await consumer.connect();
  await consumer.subscribe({ topic: 'booking_created', fromBeginning: true });

  await consumer.run({
    eachMessage: async ({ topic, partition, message }) => {
      const event = JSON.parse(message.value.toString());
      
      // Send Push Notification via Firebase Cloud Messaging (FCM)
      await sendPushNotification(event.ownerId, "New Booking Request!", "Check your dashboard for details.");
      
      // Send SMS via Twilio/Msg91
      await sendSMS(event.ownerId, "You have a new booking on StayEase!");
    },
  });
}
```

## Benefits
* **Resilience**: If the Notification Service is down, events are queued in Kafka and processed when it's back online.
* **Scalability**: Multiple consumers can read from the same topic for different purposes (e.g., Analytics Service also consuming `booking_created`).
