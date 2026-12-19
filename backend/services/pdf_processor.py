import fitz

def extract_text_from_pdf(file_path):

    document = fitz.open(file_path)

    extracted_text = ""

    for page_number, page in enumerate(document):

        page_text = page.get_text()

        extracted_text += page_text + "\n"

    document.close()

    return extracted_text
