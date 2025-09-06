import QRCode from 'qrcode';

export async function generateQrCode(url: string): Promise<string> {
  try {
    // A basic check to ensure it's a plausible URL structure.
    // The URL constructor will throw a TypeError if it's not valid.
    new URL(url);
    
    const dataUrl = await QRCode.toDataURL(url, {
      errorCorrectionLevel: 'H',
      type: 'image/png',
      margin: 2,
      color: {
        dark: '#000000FF', // Black dots
        light: '#00000000' // Transparent background
      }
    });
    return dataUrl;
  } catch (error) {
    console.error("QR Code generation error:", error);
    // Provide a more user-friendly error for invalid URLs
    if (error instanceof TypeError) {
         throw new Error("Invalid URL provided. Please enter a full URL (e.g., https://www.google.com).");
    }
    throw new Error("Failed to generate QR code.");
  }
}
