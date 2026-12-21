import mongoose from 'mongoose';

const eventSchema = new mongoose.Schema(
  {
    house: { type: mongoose.Schema.Types.ObjectId, ref: 'House', required: true },
    title: { type: String, required: true, trim: true },
    slug: { type: String, required: true, unique: true, lowercase: true, trim: true },
    category: { type: String, default: 'Competition' },
    description: { type: String, default: '' },
    rules: { type: [String], default: [] },
    venue: { type: String, default: 'MANIT Main Arena' },
    day: { type: String, default: 'Day One' },
    time: { type: String, default: 'TBA' },
    prizePool: { type: String, default: 'Glory & Gold' },
    imageUrl: { type: String, default: '' },
    status: {
      type: String,
      enum: ['upcoming', 'live', 'completed'],
      default: 'upcoming',
    },
    isFeatured: { type: Boolean, default: false },
  },
  { timestamps: true }
);

export default mongoose.model('Event', eventSchema);
