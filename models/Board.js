import mongoose from 'mongoose';

const BoardSchema = new mongoose.Schema({
  name: {
    type: String,
    required: [true, 'Please provide a name for this board.'],
    maxlength: [60, 'Name cannot be more than 60 characters'],
  },
  createdAt: {
    type: Date,
    default: Date.now,
  },
});

export default mongoose.models.Board || mongoose.model('Board', BoardSchema);