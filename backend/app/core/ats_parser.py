import io
from typing import Any

import docx
import pdfplumber
import pypdf

from app.core import engine_client
from app.core.column_untangler import ColumnUntangler


class ATSParser:
    """Document shell of the parser: text extraction and layout signals
    for PDF/DOCX/plain text. Section and contact detection are
    calculated by the Blood engine (``engine_client.parse``). Does NOT
    reproduce any proprietary ATS product; it surfaces structural
    parsing risks."""

    @classmethod
    def parse_pdf(cls, file_bytes: bytes) -> dict[str, Any]:
        naive_text_pages = []
        untangled_text_pages = []
        formatting_issues = []
        is_multi_column = False
        has_tables = False
        total_pages = 0

        try:
            with pdfplumber.open(io.BytesIO(file_bytes)) as pdf:
                total_pages = len(pdf.pages)
                for page_idx, page in enumerate(pdf.pages):
                    # Check for real data tables (ignore empty decorative layout boxes)
                    real_tables = []
                    for t in page.find_tables():
                        extracted = t.extract()
                        if extracted and any(
                            cell and cell.strip() for row in extracted for cell in row
                        ):
                            real_tables.append(t)

                    if real_tables:
                        has_tables = True
                        formatting_issues.append(
                            {
                                "type": "table_detected",
                                "severity": "high",
                                "source": "pdf",
                                "message": f"Página {page_idx + 1}: Se detectaron tablas de datos. Muchos ATS fallan al asociar el texto de las celdas en el orden correcto.",
                                "page": page_idx + 1,
                            }
                        )

                    p_naive, p_untangled, p_is_multi, _ = ColumnUntangler.untangle_page(
                        page
                    )
                    if p_is_multi:
                        is_multi_column = True
                        formatting_issues.append(
                            {
                                "type": "multi_column_detected",
                                "severity": "high",
                                "message": f"Página {page_idx + 1}: Posible diseño a doble columna. Los parsers ATS suelen mezclar el texto de izquierda a derecha de forma incoherente.",
                                "page": page_idx + 1,
                            }
                        )

                    naive_text_pages.append(p_naive)
                    untangled_text_pages.append(p_untangled)

        except Exception as e:
            # Fallback to pypdf (narrow: only PDF-read failures reach here)
            try:
                reader = pypdf.PdfReader(io.BytesIO(file_bytes))
                total_pages = len(reader.pages)
                for page in reader.pages:
                    t = (page.extract_text() or "").replace("(cid:127)", "• ")
                    naive_text_pages.append(t)
                    untangled_text_pages.append(t)
            except Exception as e2:
                formatting_issues.append(
                    {
                        "type": "parser_error",
                        "severity": "high",
                        "message": f"No se pudo extraer texto del PDF: {type(e2).__name__}",
                        "params": {"detail": type(e2).__name__},
                    }
                )
                return {
                    "raw_text": "",
                    "raw_ats_view": "",
                    "untangled_view": "",
                    "total_pages": 0,
                    "is_multi_column": False,
                    "has_tables": False,
                    "contact_info": {
                        "email": None,
                        "phone": None,
                        "linkedin": None,
                        "github": None,
                    },
                    "sections": {},
                    "formatting_issues": formatting_issues,
                }
            formatting_issues.append(
                {
                    "type": "parser_warning",
                    "severity": "medium",
                    "message": f"Lectura asistida por fallback: {str(e)[:200]}",
                    "params": {"detail": str(e)[:200]},
                }
            )

        full_naive_text = "\n\n".join(naive_text_pages)
        full_untangled_text = "\n\n".join(untangled_text_pages)
        effective_text = full_untangled_text if is_multi_column else full_naive_text

        if total_pages > 2:
            formatting_issues.append(
                {
                    "type": "length_warning",
                    "severity": "medium",
                    "message": f"Tu CV tiene {total_pages} páginas. Se recomienda mantenerlo en 1 o máximo 2 páginas para candidatos senior.",
                    "page": total_pages,
                    "params": {"pages": total_pages},
                }
            )

        extracted = engine_client.parse(effective_text)
        parsed_sections = extracted["sections"]
        contact_info = extracted["contact_info"]

        if not contact_info.get("email"):
            formatting_issues.append(
                {
                    "type": "contact_missing",
                    "severity": "high",
                    "message": "No se detectó un correo electrónico accesible por texto plano. El ATS descartará tu perfil si no puede contactarte.",
                }
            )
        if not contact_info.get("phone"):
            formatting_issues.append(
                {
                    "type": "contact_warning",
                    "severity": "medium",
                    "message": "No se detectó número de teléfono en texto plano.",
                }
            )

        return {
            "raw_text": effective_text,
            "raw_ats_view": full_naive_text.strip(),
            "untangled_view": full_untangled_text.strip(),
            "total_pages": total_pages,
            "is_multi_column": is_multi_column,
            "has_tables": has_tables,
            "contact_info": contact_info,
            "sections": parsed_sections,
            "formatting_issues": formatting_issues,
        }

    @classmethod
    def parse_docx(cls, file_bytes: bytes) -> dict[str, Any]:
        formatting_issues = []
        doc = docx.Document(io.BytesIO(file_bytes))
        paragraphs = [p.text for p in doc.paragraphs if p.text.strip()]
        full_raw_text = "\n".join(paragraphs)

        has_tables = len(doc.tables) > 0
        if has_tables:
            formatting_issues.append(
                {
                    "type": "table_detected",
                    "severity": "medium",
                    "source": "docx",
                    "message": "El documento contiene tablas de Word. Aunque DOCX es legible por ATS, las tablas complejas pueden perder jerarquía.",
                }
            )
            for table in doc.tables:
                for row in table.rows:
                    row_text = " | ".join(
                        [cell.text.strip() for cell in row.cells if cell.text.strip()]
                    )
                    if row_text:
                        full_raw_text += f"\n{row_text}"

        extracted = engine_client.parse(full_raw_text)
        parsed_sections = extracted["sections"]
        contact_info = extracted["contact_info"]

        return {
            "raw_text": full_raw_text,
            "raw_ats_view": full_raw_text.strip(),
            "total_pages": 1,
            "is_multi_column": False,
            "has_tables": has_tables,
            "contact_info": contact_info,
            "sections": parsed_sections,
            "formatting_issues": formatting_issues,
        }

    @classmethod
    def parse_plain_text(cls, text: str) -> dict[str, Any]:
        extracted = engine_client.parse(text)
        return {
            "raw_text": text,
            "raw_ats_view": text.strip(),
            "total_pages": 1,
            "is_multi_column": False,
            "has_tables": False,
            "contact_info": extracted["contact_info"],
            "sections": extracted["sections"],
            "formatting_issues": [],
        }
