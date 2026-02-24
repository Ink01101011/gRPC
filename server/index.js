const grpc = require("@grpc/grpc-js");
const protoLoader = require("@grpc/proto-loader");

const users = require("./db/users.json");

// 1. Load ไฟล์ .proto
const packageDefinition = protoLoader.loadSync("../proto/user.proto", {});
const userProto = grpc.loadPackageDefinition(packageDefinition);

// 2. สร้าง Function การทำงาน
function findUser(call, callback) {
  const id = call.request.id;
  console.log(`ได้รับคำขอจาก ID: ${id}`);
  const user = users.find((u) => u.id === id);
  if (!user) {
    console.error(`ไม่พบผู้ใช้ที่มี ID: ${id}`);
    callback({ code: grpc.status.NOT_FOUND, message: "User not found" });
    return;
  }

  const isReturnAddress = call.request.is_return_address;
  const isReturnCompany = call.request.is_return_company;
  if (!isReturnAddress) {
    delete user.address; // ลบข้อมูลที่อยู่ถ้าไม่ต้องการส่งกลับ
  }
  if (!isReturnCompany) {
    delete user.company; // ลบข้อมูลบริษัทถ้าไม่ต้องการส่งกลับ
  }
  // callback(error, response_data)
  callback(null, user);
}

// 3. Setup และเริ่มรัน Server
const server = new grpc.Server();
server.addService(userProto.User.service, { FindUser: findUser });

const PORT = "127.0.0.1:50051";

server.bindAsync(
  PORT,
  grpc.ServerCredentials.createInsecure(),
  (err, _port) => {
    if (err) {
      console.error(`เกิดข้อผิดพลาดในการ Bind: ${err.message}`);
      return;
    }

    // ไม่ต้องมี server.start() แล้ว!
    console.log(`Server รันสำเร็จและพร้อมใช้งานที่ ${PORT}`);
  },
);

process.on("SIGINT", () => {
  console.log("\nกำลังปิด Server...");
  server.tryShutdown(() => {
    console.log("Server ปิดเรียบร้อยแล้ว");
    process.exit(0);
  });
});
