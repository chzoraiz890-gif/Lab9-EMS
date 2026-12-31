const dns = require('dns');
dns.setServers(['8.8.8.8', '1.1.1.1']);
require("dotenv").config({ path: __dirname + "/.env" });
const express = require("express");
const mongoose = require("mongoose");
const cors = require("cors");

const app = express();
const PORT = process.env.PORT || 5000;
const MONGO_URI = process.env.MONGO_URI;

if (!MONGO_URI) {
    console.error("MONGO_URI is missing. Add it to backend/.env");
    process.exit(1);
}

app.use(cors());
app.use(express.json());

mongoose.connect(MONGO_URI)
    .then(() => console.log("MongoDB Connected"))
    .catch((err) => console.log(err));

const PersonSchema = new mongoose.Schema({
    name: { type: String, required: true },
    age: Number,
    gender: String,
    salary: Number
});

const Person = mongoose.model("modelname", PersonSchema, "personCollection");

// Wrap each route so errors are returned as JSON
const handle = (fn) => async (req, res) => {
    try {
        await fn(req, res);
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
};

// Insert one
app.post("/api/persons", handle(async (req, res) => {
    const { name, age, gender, salary } = req.body;
    res.status(201).json(await Person.create({ name, age, gender, salary }));
}));

// Find all
app.get("/api/persons", handle(async (req, res) => {
    res.json(await Person.find({}).sort({ salary: 1 }).select("name age salary gender"));
}));

// Count documents
app.get("/api/persons/count", handle(async (req, res) => {
    res.json({ totalDocuments: await Person.countDocuments() });
}));

// Update salary by gender
app.put("/api/persons/update-salary", handle(async (req, res) => {
    const { gender, salary } = req.body;
    res.json(await Person.updateMany({ gender }, { salary }));
}));

app.listen(PORT, () => console.log(`Server running on port ${PORT}`));
