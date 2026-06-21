import os
import uuid
import logging
from backend.app.core.config import settings

logger = logging.getLogger("app.storage")

class StorageService:
    @staticmethod
    def save_file(filename: str, file_bytes: bytes) -> str:
        """
        Saves a file and returns its URL.
        Defaults to local disk storage, or uploads to Supabase if configured.
        """
        unique_id = str(uuid.uuid4())[:8]
        safe_filename = f"{unique_id}_{filename.replace(' ', '_')}"
        
        # Check if Supabase keys are present to upload to Supabase
        if settings.SUPABASE_URL and settings.SUPABASE_KEY:
            try:
                from supabase import create_client, Client
                logger.info("Uploading file to Supabase Storage...")
                supabase: Client = create_client(settings.SUPABASE_URL, settings.SUPABASE_KEY)
                
                # Check / Create bucket if possible (Supabase handles this usually)
                response = supabase.storage.from_(settings.SUPABASE_BUCKET).upload(
                    path=safe_filename,
                    file=file_bytes,
                    file_options={"content-type": "application/octet-stream"}
                )
                
                # Get public URL
                public_url = supabase.storage.from_(settings.SUPABASE_BUCKET).get_public_url(safe_filename)
                logger.info(f"Supabase upload success. Public URL: {public_url}")
                return public_url
            except Exception as e:
                logger.error(f"Failed to upload to Supabase: {e}. Falling back to local storage.")
        
        # Fallback Local Storage
        logger.info("Using local storage for file saving...")
        local_path = os.path.join(settings.LOCAL_STORAGE_DIR, safe_filename)
        
        # Write bytes
        with open(local_path, "wb") as f:
            f.write(file_bytes)
            
        # Return a mockable URL that points to our backend API static directory
        # The frontend will download/view resumes relative to the backend server
        local_url = f"/api/v1/resume/download/{safe_filename}"
        logger.info(f"Local storage success. Relative URL: {local_url}")
        return local_url
