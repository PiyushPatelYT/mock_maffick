import mongoose from 'mongoose';

const registrationSchema = new mongoose.Schema(
  {
    name: { type: String, required: true, trim: true },
    email: { type: String, required: true, lowercase: true, trim: true },
    phone: { type: String, required: true, trim: true },
    college: { type: String, default: 'MANIT Bhopal', trim: true },
    housePreference: { type: String, default: 'Undecided' },
    notes: { type: String, default: '' },
    status: {
      type: String,
      enum: ['pending', 'confirmed', 'checked-in'],
      default: 'pending',
    },
  },
  { timestamps: true }
);

export default mongoose.model('Registration', registrationSchema);
