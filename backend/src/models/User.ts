import { Schema, model, Document } from 'mongoose';
import bcrypt from 'bcrypt';

export interface IUser extends Document {
  username: string;
  email: string;
  passwordHash: string;
  role: 'Admin' | 'Operations Manager' | 'Warehouse Manager' | 'Customs Officer' | 'Customer';
  profile: {
    fullName: string;
    phoneNumber?: string;
    assignedWarehouseId?: Schema.Types.ObjectId;
    assignedPort?: string;
  };
  status: 'Active' | 'Suspended';
  createdAt: Date;
  updatedAt: Date;
  comparePassword(password: string): Promise<boolean>;
}

const UserSchema = new Schema<IUser>(
  {
    username: { type: String, required: true, unique: true, trim: true },
    email: { type: String, required: true, unique: true, lowercase: true, trim: true },
    passwordHash: { type: String, required: true },
    role: {
      type: String,
      enum: ['Admin', 'Operations Manager', 'Warehouse Manager', 'Customs Officer', 'Customer'],
      required: true
    },
    profile: {
      fullName: { type: String, required: true },
      phoneNumber: String,
      assignedWarehouseId: { type: Schema.Types.ObjectId, ref: 'Warehouse', default: null },
      assignedPort: { type: String, default: null }
    },
    status: {
      type: String,
      enum: ['Active', 'Suspended'],
      default: 'Active'
    }
  },
  { timestamps: true }
);

// Method to verify passwords
UserSchema.methods.comparePassword = async function (password: string): Promise<boolean> {
  return bcrypt.compare(password, this.passwordHash);
};

export const User = model<IUser>('User', UserSchema);
export default User;
