import * as functions from "firebase-functions";
import * as admin from "firebase-admin";

admin.initializeApp();

// 1. validateAndCreateSubmission
export const validateAndCreateSubmission = functions.https.onCall(async (data, context) => {
  // Validate fields, normalize email/phone, save participant, issue edit token
  const { email, phone, ...rest } = data;
  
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

  const newDoc = await admin.firestore().collection("participants").add({
    ...rest,
    email: normalizedEmail,
    phoneNormalized: normalizedPhone,
    status: "pending",
    createdAt: admin.firestore.FieldValue.serverTimestamp(),
  });

  return { success: true, participantId: newDoc.id };
});

// 2. processUploadedPhoto (Storage trigger)
export const processUploadedPhoto = functions.storage.object().onFinalize(async (object) => {
  const filePath = object.name;
  if (!filePath) return;
  
  // Implementation: inspect metadata, create thumbnail, web version, print version
  functions.logger.info(`Processing photo: ${filePath}`);
});

// 3. enhancePhoto (Callable or trigger)
export const enhancePhoto = functions.https.onCall(async (data, context) => {
  // Call AI agent to adjust brightness, sharpness, restore old photos
  functions.logger.info(`Enhancing photo: ${data.photoId}`);
  return { success: true, status: "enhanced" };
});

// 4. enhanceText
export const enhanceText = functions.https.onCall(async (data, context) => {
  // Call NLP AI agent to improve grammar
  const { text } = data;
  return { enhancedText: text + " (enhanced)" }; // Stub
});

// 5. generateIndividualPdf
export const generateIndividualPdf = functions.https.onCall(async (data, context) => {
  // Use puppeteer/playwright to render and export PDF
  functions.logger.info(`Generating PDF for participant: ${data.participantId}`);
  return { success: true, url: "https://example.com/pdf/1" };
});

// 6. generateFullAlbumPdf
export const generateFullAlbumPdf = functions.https.onCall(async (data, context) => {
  // Gather approved entries, assemble sections, export PDF
  functions.logger.info("Generating Full Album PDF");
  return { success: true, url: "https://example.com/pdf/album" };
});

// 7. detectDuplicateSubmission
export const detectDuplicateSubmission = functions.firestore.document("participants/{participantId}").onCreate(async (snap, context) => {
  // Find duplicates via similarity check
  functions.logger.info(`Checking duplicates for ${context.params.participantId}`);
});
