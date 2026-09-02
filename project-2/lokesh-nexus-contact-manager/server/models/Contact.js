const mongoose = require('mongoose');

const CATEGORIES = ['Personal', 'Professional', 'Family', 'Friends', 'Client', 'Business', 'Other'];

const ContactSchema = new mongoose.Schema(
  {
    userId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: true,
      index: true,
    },
    firstName: {
      type: String,
      required: [true, 'First name is required'],
      trim: true,
      maxlength: [60, 'First name cannot exceed 60 characters'],
    },
    lastName: {
      type: String,
      trim: true,
      maxlength: [60, 'Last name cannot exceed 60 characters'],
      default: '',
    },
    email: {
      type: String,
      trim: true,
      lowercase: true,
      match: [/^[^\s@]+@[^\s@]+\.[^\s@]+$/, 'Please provide a valid email address'],
      default: '',
    },
    phone: {
      type: String,
      trim: true,
      match: [/^[0-9+\-\s()]{6,20}$/, 'Please provide a valid phone number'],
      default: '',
    },
    alternatePhone: {
      type: String,
      trim: true,
      match: [/^[0-9+\-\s()]{0,20}$/, 'Please provide a valid alternate phone number'],
      default: '',
    },
    address: { type: String, trim: true, default: '' },
    city: { type: String, trim: true, default: '' },
    state: { type: String, trim: true, default: '' },
    country: { type: String, trim: true, default: '' },
    postalCode: { type: String, trim: true, default: '' },
    company: { type: String, trim: true, default: '' },
    jobTitle: { type: String, trim: true, default: '' },
    website: {
      type: String,
      trim: true,
      match: [/^(https?:\/\/)[^\s]+\.[^\s]+$/, 'Please provide a valid URL starting with http:// or https://'],
      default: '',
    },
    notes: { type: String, trim: true, maxlength: [2000, 'Notes cannot exceed 2000 characters'], default: '' },
    category: {
      type: String,
      enum: { values: CATEGORIES, message: 'Category must be one of: ' + CATEGORIES.join(', ') },
      default: 'Other',
    },
    tags: {
      type: [String],
      default: [],
      set: (tags) => (Array.isArray(tags) ? tags.map((t) => String(t).trim()).filter(Boolean) : []),
    },
    favorite: { type: Boolean, default: false },
    archived: { type: Boolean, default: false },
    deletedAt: { type: Date, default: null },
  },
  { timestamps: true }
);

// A contact is only "unique" against contacts *this user* has created,
// and only while it has not been soft-deleted.
ContactSchema.index({ userId: 1, email: 1 }, { partialFilterExpression: { email: { $ne: '' }, deletedAt: null } });
ContactSchema.index({ userId: 1, phone: 1 }, { partialFilterExpression: { phone: { $ne: '' }, deletedAt: null } });
ContactSchema.index({ userId: 1, deletedAt: 1, archived: 1 });
ContactSchema.index({ userId: 1, category: 1 });
ContactSchema.index({ userId: 1, favorite: 1 });
ContactSchema.index({ firstName: 'text', lastName: 'text', email: 'text', company: 'text' });

// Default query scope: never return soft-deleted contacts unless explicitly requested.
ContactSchema.statics.CATEGORIES = CATEGORIES;

ContactSchema.set('toJSON', {
  transform: (_doc, ret) => {
    delete ret.__v;
    return ret;
  },
});

module.exports = mongoose.model('Contact', ContactSchema);
