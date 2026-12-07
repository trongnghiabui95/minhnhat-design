import "server-only";

/**
 * Kết nối Google (Drive, Sheets, Gmail) bằng OAuth của chủ doanh nghiệp – hoàn thiện ở Prompt 16.
 * Trả về access token hợp lệ, hoặc null nếu chưa kết nối.
 */
export async function getGoogleAccessToken(): Promise<string | null> {
  return null;
}
