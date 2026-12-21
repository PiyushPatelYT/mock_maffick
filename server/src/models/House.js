import mongoose from 'mongoose';

const houseSchema = new mongoose.Schema(
  {
    slug: { type: String, required: true, unique: true, lowercase: true, trim: true },
    name: { type: String, required: true, trim: true },
    archetype: { type: String, default: '' },
    motto: { type: String, default: '' },
    description: { type: String, default: '' },
    sigilName: { type: String, default: 'crown' },
    accentColor: { type: String, default: '#C9A227' },
    bannerImage: { type: String, default: '' },
    order: { type: Number, default: 0 },
    isActive: { type: Boolean, default: true },
  },
  { timestamps: true }
);

export default mongoose.model('House', houseSchema);
