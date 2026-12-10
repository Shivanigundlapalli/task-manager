import mongoose from "mongoose";

const taskSchema = new mongoose.Schema(
  {
    title: { 
      type: String, 
      required: true,
      trim: true,
      maxlength: 200
    },
    completed: { 
      type: Boolean, 
      default: false 
    },
    sessionId: {
      type: String,
      required: true,
      index: true
    }
  },
  { 
    timestamps: true 
  }
);

export default mongoose.model("Task", taskSchema);
