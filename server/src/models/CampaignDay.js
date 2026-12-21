import mongoose from 'mongoose';

const scheduleItemSchema = new mongoose.Schema(
  {
    time: { type: String, required: true },
    title: { type: String, required: true },
    venue: { type: String, default: 'Main Stage' },
    houseTag: { type: String, default: 'All Houses' },
    status: {
      type: String,
      enum: ['scheduled', 'live', 'completed'],
      default: 'scheduled',
    },
  },
  { _id: true }
);

const campaignDaySchema = new mongoose.Schema(
  {
    dayNumber: { type: Number, required: true, unique: true },
    label: { type: String, required: true },
    title: { type: String, required: true },
    subtitle: { type: String, default: '' },
    items: { type: [scheduleItemSchema], default: [] },
  },
  { timestamps: true }
);

export default mongoose.model('CampaignDay', campaignDaySchema);
