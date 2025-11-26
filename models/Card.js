import mongoose from 'mongoose';

const CardSchema = new mongoose.Schema({
  title: {
    type: String,
    required: [true, 'Please provide a title for this card.'],
  },
  description: {
    type: String,
    default: "",
  },
  listId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'List',
    required: true,
  },
  createdAt: {
    type: Date,
    default: Date.now,
  },
});

export default mongoose.models.Card || mongoose.model('Card', CardSchema);