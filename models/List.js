import mongoose from 'mongoose';

const ListSchema = new mongoose.Schema({
  name: {
    type: String,
    required: [true, 'Please provide a name for this list.'],
  },
  boardId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Board',
    required: true,
  },
  createdAt: {
    type: Date,
    default: Date.now,
  },
});

export default mongoose.models.List || mongoose.model('List', ListSchema);