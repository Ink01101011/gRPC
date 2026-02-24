const grpc = require('@grpc/grpc-js');
const protoLoader = require('@grpc/proto-loader');

// 1. Load ไฟล์ .proto เหมือนฝั่ง Server
const packageDefinition = protoLoader.loadSync('../proto/greet.proto', {});
const greetProto = grpc.loadPackageDefinition(packageDefinition);

// 2. สร้าง Client เพื่อเชื่อมต่อไปยัง Server
const client = new greetProto.Greeter(
  'localhost:50051',
  grpc.credentials.createInsecure()
);

// 3. เรียกใช้งาน Method
client.SayHello({ id: 99 }, (error, response) => {
  if (!error) {
    console.log('คำตอบจาก Server:', response);
  } else {
    console.error('เกิดข้อผิดพลาด:', error);
  }
});