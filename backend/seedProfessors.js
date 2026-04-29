const mongoose = require("mongoose");
const dotenv = require("dotenv");
dotenv.config();
 
const professorSchema = new mongoose.Schema({
  name: String,
  username: String,
  password: String,
  profilePic: String,
  designation: String,
  department: String,
});
 
const Professor = mongoose.model("Professor", professorSchema);
 
async function seed() {
  await mongoose.connect(process.env.MONGO_URI);
  console.log("Connected to MongoDB");
 
  // Clear existing professors (optional — comment out if you want to keep existing)
  await Professor.deleteMany({});
  console.log("Cleared existing professors");
 
  const professors = [
    {
      name: "Admin User",
      username: "admin",
      password: "123",
      designation: "HOD",
      department: "Computer Science",
      profilePic: "",
    },
    {
      name: "Jennifer Winget",
      username: "winget",
      password: "911",
      designation: "Assistant Professor",
      department: "Computer Science",
      profilePic: "",
    },
  ];
 
  await Professor.insertMany(professors);
  console.log("✅ Professors inserted successfully:");
  professors.forEach((p) => console.log(`   → ${p.username} / ${p.password}`));
 
  await mongoose.disconnect();
  console.log("Done. You can now login.");
}
 
seed().catch((err) => {
  console.error("Error:", err.message);
  process.exit(1);
});