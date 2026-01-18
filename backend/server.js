require("dotenv").config();

const JobApplication = require("./models/JobApplication");
const express = require("express");
const mongoose = require("mongoose");
const cors = require("cors");
const EventEmitter = require("events");

const app = express();
const jobEvent = new EventEmitter();

app.use(cors());
app.use(express.json());

mongoose
  .connect(process.env.MONGO_URI)
  .then(() => console.log("MongoDB Connected"))
  .catch(err => console.error("MongoDB Error:", err));

app.get("/", (req, res) => {
  res.send("Backend is running");
});

// POST – create application
app.post("/apply/:jobId", async (req, res) => {
  try {
    const { jobId } = req.params;

    const application = new JobApplication({ jobId });
    await application.save();

    jobEvent.emit("jobApplied", jobId);

    res.json({
      message: "Applied successfully",
      application,
    });
  } catch (error) {
    res.status(500).json({ message: "Failed to apply for job" });
  }
});

// GET – read applications
app.get("/applications", async (req, res) => {
  try {
    const applications = await JobApplication.find().sort({ createdAt: -1 });
    res.json(applications);
  } catch (error) {
    res.status(500).json({ message: "Failed to fetch applications" });
  }
});

// DELETE – delete application ✅ MUST BE HERE
app.delete("/applications/:id", async (req, res) => {
  try {
    const { id } = req.params;

    const deletedApplication = await JobApplication.findByIdAndDelete(id);

    if (!deletedApplication) {
      return res.status(404).json({ message: "Application not found" });
    }

    res.json({ message: "Application deleted successfully" });
  } catch (error) {
    res.status(500).json({ message: "Failed to delete application" });
  }
});
// UPDATE – update application
app.put("/applications/:id", async (req, res) => {
  try {
    const { id } = req.params;
    const { jobId } = req.body;

    const updatedApplication = await JobApplication.findByIdAndUpdate(
      id,
      { jobId },
      { new: true }
    );

    if (!updatedApplication) {
      return res.status(404).json({ message: "Application not found" });
    }

    res.json({
      message: "Application updated successfully",
      application: updatedApplication,
    });
  } catch (error) {
    console.error(error);
    res.status(500).json({ message: "Failed to update application" });
  }
});


jobEvent.on("jobApplied", (jobId) => {
  console.log("New application for job:", jobId);
});
// UPDATE a job application by ID
app.put("/applications/:id", async (req, res) => {
  try {
    const { id } = req.params;
    const { jobId } = req.body;

    const updatedApplication = await JobApplication.findByIdAndUpdate(
      id,
      { jobId },
      { new: true }
    );

    if (!updatedApplication) {
      return res.status(404).json({ message: "Application not found" });
    }

    res.json({
      message: "Application updated successfully",
      application: updatedApplication,
    });
  } catch (error) {
    console.error(error);
    res.status(500).json({ message: "Failed to update application" });
  }
});

// 🚀 START SERVER (ALWAYS LAST)
const PORT = process.env.PORT || 5001;
app.listen(PORT, () => console.log(`Server running on port ${PORT}`));
