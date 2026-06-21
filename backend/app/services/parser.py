import io
from pypdf import PdfReader
from docx import Document

class ResumeParser:
    @staticmethod
    def extract_text_from_pdf(file_bytes: bytes) -> str:
        """
        Extracts plain text from PDF bytes.
        """
        try:
            pdf_file = io.BytesIO(file_bytes)
            reader = PdfReader(pdf_file)
            text_parts = []
            for page in reader.pages:
                page_text = page.extract_text()
                if page_text:
                    text_parts.append(page_text)
            return "\n".join(text_parts)
        except Exception as e:
            raise ValueError(f"Failed to parse PDF document: {str(e)}")

    @staticmethod
    def extract_text_from_docx(file_bytes: bytes) -> str:
        """
        Extracts plain text from DOCX bytes.
        """
        try:
            docx_file = io.BytesIO(file_bytes)
            doc = Document(docx_file)
            
            # Extract text from paragraphs
            text_parts = [p.text for p in doc.paragraphs]
            
            # Extract text from tables
            for table in doc.tables:
                for row in table.rows:
                    row_text = [cell.text for cell in row.cells if cell.text]
                    if row_text:
                        text_parts.append(" | ".join(row_text))
            
            return "\n".join(text_parts)
        except Exception as e:
            raise ValueError(f"Failed to parse Word (.docx) document: {str(e)}")

    @classmethod
    def parse_file(cls, filename: str, file_bytes: bytes) -> str:
        """
        Dispatches file to the proper parser based on extension.
        """
        lower_filename = filename.lower()
        if lower_filename.endswith(".pdf"):
            return cls.extract_text_from_pdf(file_bytes)
        elif lower_filename.endswith(".docx"):
            return cls.extract_text_from_docx(file_bytes)
        else:
            # Fallback for plain text files if uploaded
            try:
                return file_bytes.decode("utf-8")
            except Exception:
                raise ValueError("Unsupported file format. Please upload a PDF or DOCX file.")
