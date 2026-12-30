import mongoose from "mongoose";

const restaurantSchema = new mongoose.Schema({
    name: { type: String, required: true },
    description: { type: String, required: true },
    image: { type: String, required: true },
    rating: { type: Number, default: 0 },
    location: { type: String, required: true },
    cuisine: { type: Array, required: true }, 
    isClosed: { type: Boolean, default: false },
    swiggyId: { type: String, required: true }, 
    lat: { type: Number }, 
    lng: { type: Number },
    geoLocation: {
        type: { type: String, enum: ['Point'], default: 'Point' },
        coordinates: { type: [Number], default: [0, 0] } // [lng, lat]
    }
});

restaurantSchema.index({ geoLocation: '2dsphere' });

restaurantSchema.pre('save', function (next) {
    if (typeof this.lng === 'number' && typeof this.lat === 'number') {
        this.geoLocation = { type: 'Point', coordinates: [this.lng, this.lat] };
    }
    next();
});

const restaurantModel = mongoose.models.Restaurant || mongoose.model("Restaurant", restaurantSchema);
export default restaurantModel;