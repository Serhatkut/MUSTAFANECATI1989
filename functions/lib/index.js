"use strict";
var __rest = (this && this.__rest) || function (s, e) {
    var t = {};
    for (var p in s) if (Object.prototype.hasOwnProperty.call(s, p) && e.indexOf(p) < 0)
        t[p] = s[p];
    if (s != null && typeof Object.getOwnPropertySymbols === "function")
        for (var i = 0, p = Object.getOwnPropertySymbols(s); i < p.length; i++) {
            if (e.indexOf(p[i]) < 0 && Object.prototype.propertyIsEnumerable.call(s, p[i]))
                t[p[i]] = s[p[i]];
        }
    return t;
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.detectDuplicateSubmission = exports.generateFullAlbumPdf = exports.generateIndividualPdf = exports.enhanceText = exports.enhancePhoto = exports.processUploadedPhoto = exports.validateAndCreateSubmission = void 0;
const functions = require("firebase-functions");
const admin = require("firebase-admin");
admin.initializeApp();
// 1. validateAndCreateSubmission
exports.validateAndCreateSubmission = functions.https.onCall(async (data, context) => {
    // Validate fields, normalize email/phone, save participant, issue edit token
    const { email, phone } = data, rest = __rest(data, ["email", "phone"]);
    if (!email || !phone) {
        throw new functions.https.HttpsError("invalid-argument", "Email and phone are required.");
    }
    const normalizedEmail = email.toLowerCase().trim();
    const normalizedPhone = phone.trim(); // Simplified phone normalization
    // check for duplicates (basic)
    const existingUser = await admin.firestore().collection("participants").where("email", "==", normalizedEmail).get();
    if (!existingUser.empty) {
        throw new functions.https.HttpsError("already-exists", "User with this email already submitted.");
    }
    const newDoc = await admin.firestore().collection("participants").add(Object.assign(Object.assign({}, rest), { email: normalizedEmail, phoneNormalized: normalizedPhone, status: "pending", createdAt: admin.firestore.FieldValue.serverTimestamp() }));
    return { success: true, participantId: newDoc.id };
});
// 2. processUploadedPhoto (Storage trigger)
exports.processUploadedPhoto = functions.storage.object().onFinalize(async (object) => {
    const filePath = object.name;
    if (!filePath)
        return;
    // Implementation: inspect metadata, create thumbnail, web version, print version
    functions.logger.info(`Processing photo: ${filePath}`);
});
// 3. enhancePhoto (Callable or trigger)
exports.enhancePhoto = functions.https.onCall(async (data, context) => {
    // Call AI agent to adjust brightness, sharpness, restore old photos
    functions.logger.info(`Enhancing photo: ${data.photoId}`);
    return { success: true, status: "enhanced" };
});
// 4. enhanceText
exports.enhanceText = functions.https.onCall(async (data, context) => {
    // Call NLP AI agent to improve grammar
    const { text } = data;
    return { enhancedText: text + " (enhanced)" }; // Stub
});
// 5. generateIndividualPdf
exports.generateIndividualPdf = functions.https.onCall(async (data, context) => {
    // Use puppeteer/playwright to render and export PDF
    functions.logger.info(`Generating PDF for participant: ${data.participantId}`);
    return { success: true, url: "https://example.com/pdf/1" };
});
// 6. generateFullAlbumPdf
exports.generateFullAlbumPdf = functions.https.onCall(async (data, context) => {
    // Gather approved entries, assemble sections, export PDF
    functions.logger.info("Generating Full Album PDF");
    return { success: true, url: "https://example.com/pdf/album" };
});
// 7. detectDuplicateSubmission
exports.detectDuplicateSubmission = functions.firestore.document("participants/{participantId}").onCreate(async (snap, context) => {
    // Find duplicates via similarity check
    functions.logger.info(`Checking duplicates for ${context.params.participantId}`);
});
//# sourceMappingURL=index.js.map