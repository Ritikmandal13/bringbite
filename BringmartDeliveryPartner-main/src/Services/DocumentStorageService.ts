import AsyncStorage from '@react-native-async-storage/async-storage';

export interface DocumentData {
  uri: string;
  uploadedAt: string;
  documentType: string;
}

export interface UploadedDocuments {
  profile: boolean;
  aadhar: boolean;
  pan: boolean;
  drivingLicense: boolean;
  vehicleRC: boolean;
}

const DOCUMENT_STORAGE_KEY = 'uploaded_documents';
const DOCUMENT_DATA_KEY = 'document_data';

class DocumentStorageService {
  // Save uploaded document status
  static async saveDocumentStatus(documentType: string, isUploaded: boolean): Promise<void> {
    try {
      const existingData = await this.getUploadedDocuments();
      const updatedData = {
        ...existingData,
        [documentType]: isUploaded,
      };
      
      await AsyncStorage.setItem(DOCUMENT_STORAGE_KEY, JSON.stringify(updatedData));
    } catch (error) {
      console.error('Error saving document status:', error);
      throw error;
    }
  }

  // Get all uploaded document statuses
  static async getUploadedDocuments(): Promise<UploadedDocuments> {
    try {
      const data = await AsyncStorage.getItem(DOCUMENT_STORAGE_KEY);
      if (data) {
        return JSON.parse(data);
      }
      return {
        profile: false,
        aadhar: false,
        pan: false,
        drivingLicense: false,
        vehicleRC: false,
      };
    } catch (error) {
      console.error('Error getting uploaded documents:', error);
      return {
        profile: false,
        aadhar: false,
        pan: false,
        drivingLicense: false,
        vehicleRC: false,
      };
    }
  }

  // Save document data (image URI, upload time, etc.)
  static async saveDocumentData(documentType: string, documentData: DocumentData): Promise<void> {
    try {
      const existingData = await this.getAllDocumentData();
      const updatedData = {
        ...existingData,
        [documentType]: documentData,
      };
      
      await AsyncStorage.setItem(DOCUMENT_DATA_KEY, JSON.stringify(updatedData));
    } catch (error) {
      console.error('Error saving document data:', error);
      throw error;
    }
  }

  // Get all document data
  static async getAllDocumentData(): Promise<Record<string, DocumentData>> {
    try {
      const data = await AsyncStorage.getItem(DOCUMENT_DATA_KEY);
      if (data) {
        return JSON.parse(data);
      }
      return {};
    } catch (error) {
      console.error('Error getting document data:', error);
      return {};
    }
  }

  // Get specific document data
  static async getDocumentData(documentType: string): Promise<DocumentData | null> {
    try {
      const allData = await this.getAllDocumentData();
      return allData[documentType] || null;
    } catch (error) {
      console.error('Error getting document data:', error);
      return null;
    }
  }

  // Clear all document data
  static async clearAllDocuments(): Promise<void> {
    try {
      await AsyncStorage.removeItem(DOCUMENT_STORAGE_KEY);
      await AsyncStorage.removeItem(DOCUMENT_DATA_KEY);
    } catch (error) {
      console.error('Error clearing documents:', error);
      throw error;
    }
  }

  // Clear specific document
  static async clearDocument(documentType: string): Promise<void> {
    try {
      // Remove from status
      const existingStatus = await this.getUploadedDocuments();
      const updatedStatus = {
        ...existingStatus,
        [documentType]: false,
      };
      await AsyncStorage.setItem(DOCUMENT_STORAGE_KEY, JSON.stringify(updatedStatus));

      // Remove from data
      const existingData = await this.getAllDocumentData();
      const updatedData = { ...existingData };
      delete updatedData[documentType];
      await AsyncStorage.setItem(DOCUMENT_DATA_KEY, JSON.stringify(updatedData));
    } catch (error) {
      console.error('Error clearing document:', error);
      throw error;
    }
  }

  // Check if all required documents are uploaded
  static async areAllDocumentsUploaded(requiredDocuments: string[]): Promise<boolean> {
    try {
      const uploadedDocs = await this.getUploadedDocuments();
      return requiredDocuments.every(doc => uploadedDocs[doc as keyof UploadedDocuments]);
    } catch (error) {
      console.error('Error checking document status:', error);
      return false;
    }
  }
}

export default DocumentStorageService;
