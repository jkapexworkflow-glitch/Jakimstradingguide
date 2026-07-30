"""
extract_from_docx.py — regenerate books_parsed.json from the source .docx.

Usage:
    python3 extract_from_docx.py /path/to/Project_APEX_Institutional_Trading_Library.docx

Run this only if the source Word document changes (new book added, video
links re-verified, workbook content edited). It walks the doc's own heading
structure (Heading 1 = book title, Heading 2 = field label, Heading 3 =
workbook subsection, List Paragraph = bullet item) so it stays correct as
long as that structure is preserved in the .docx.

After running this, run build_data.py to regenerate js/data.js.
"""
import sys, json, re
import docx
from docx.oxml.ns import qn

def get_hyperlinks(paragraph):
    links = []
    rels = paragraph.part.rels
    for hyperlink in paragraph._p.findall(qn('w:hyperlink')):
        rid = hyperlink.get(qn('r:id'))
        text = "".join(node.text or "" for node in hyperlink.findall('.//' + qn('w:t')))
        url = rels[rid].target_ref if rid in rels else None
        links.append((text, url))
    return links

def load_items(path):
    d = docx.Document(path)
    items = []
    for p in d.paragraphs:
        if not p.text.strip():
            continue
        style = p.style.name if p.style else "Normal"
        items.append({"text": p.text.strip(), "style": style, "links": get_hyperlinks(p)})
    return items

def parse_book(section):
    title_line = section[0]["text"]
    m = re.match(r'^(\d+)\.\s+(.*)$', title_line)
    num, title = int(m.group(1)), m.group(2)
    meta = {}
    i = 1
    while i < len(section) and section[i]["style"] != "Heading 2":
        line = section[i]["text"]
        for key, prefix in [("author","Author:"),("year","Year:"),("tier","Tier:"),
                             ("difficulty","Difficulty:"),("primaryTopic","Primary Topic:"),
                             ("readingTime","Estimated Reading Time:")]:
            if line.startswith(prefix):
                meta[key] = line[len(prefix):].strip()
        i += 1
    data = {"id": None, "num": num, "title": title, **meta,
            "whyMatters": "", "coreLessons": [], "institutionalRelevance": "",
            "strengths": "", "weaknesses": "", "whoShouldRead": "",
            "keyConcepts": [], "practicalApplication": "", "tgRelationship": "",
            "videos": [], "workbook": {"objectives": [], "takeaways": [], "mistakes": [],
                                        "questions": [], "exercises": [], "journal": "", "chart": ""}}
    current_h2, current_h3, video_buf = None, None, None
    def flush():
        nonlocal video_buf
        if video_buf and video_buf.get("title"):
            data["videos"].append(video_buf)
        video_buf = None
    while i < len(section):
        it = section[i]; style, text, links = it["style"], it["text"], it["links"]
        if style == "Heading 2":
            if current_h2 == "Video Companion": flush()
            current_h2, current_h3 = text, None; i += 1; continue
        if style == "Heading 3":
            current_h3 = text; i += 1; continue
        if current_h2 == "Why This Book Matters":
            data["whyMatters"] += (" " if data["whyMatters"] else "") + text
        elif current_h2 == "Core Lessons":
            data["coreLessons"].append(text)
        elif current_h2 == "Institutional Relevance":
            data["institutionalRelevance"] += (" " if data["institutionalRelevance"] else "") + text
        elif current_h2 == "Strengths & Weaknesses":
            if text.startswith("Strengths:"): data["strengths"] = text[len("Strengths:"):].strip()
            elif text.startswith("Weaknesses:"): data["weaknesses"] = text[len("Weaknesses:"):].strip()
        elif current_h2 == "Who Should Read This":
            data["whoShouldRead"] += (" " if data["whoShouldRead"] else "") + text
        elif current_h2 == "Key Concepts":
            data["keyConcepts"].append(text)
        elif current_h2 == "Practical Application":
            data["practicalApplication"] += (" " if data["practicalApplication"] else "") + text
        elif current_h2 == "Relationship to The Trading Geek's Teaching Style":
            data["tgRelationship"] += (" " if data["tgRelationship"] else "") + text
        elif current_h2 == "Video Companion":
            if links:
                flush(); video_buf = {"title": links[0][0], "url": links[0][1], "channel":"", "duration":"", "why":"", "reinforces":"", "sourcingNote":""}
            elif text.startswith("Channel:"):
                parts = text.split("•"); ch = parts[0].replace("Channel:","").strip()
                dur = parts[1].replace("Duration:","").strip() if len(parts)>1 else ""
                if video_buf is None: video_buf = {"title":"", "url":"", "channel":ch, "duration":dur, "why":"", "reinforces":"", "sourcingNote":""}
                else: video_buf["channel"], video_buf["duration"] = ch, dur
            elif text.startswith("Why selected:"):
                if video_buf is not None: video_buf["why"] = text[len("Why selected:"):].strip()
            elif text.startswith("Reinforces:"):
                if video_buf is not None: video_buf["reinforces"] = text[len("Reinforces:"):].strip()
            elif text.startswith("Sourcing note:"):
                if video_buf is not None: video_buf["sourcingNote"] = text[len("Sourcing note:"):].strip()
            else:
                flush(); video_buf = {"title": text, "url":"", "channel":"", "duration":"", "why":"", "reinforces":"", "sourcingNote":""}
        elif current_h2 == "Study Workbook":
            wb = data["workbook"]
            if current_h3 == "Learning Objectives": wb["objectives"].append(text)
            elif current_h3 == "Key Takeaways": wb["takeaways"].append(text)
            elif current_h3 == "Common Mistakes": wb["mistakes"].append(text)
            elif current_h3 == "Revision Questions": wb["questions"].append(text)
            elif current_h3 == "Suggested Practical Exercises": wb["exercises"].append(text)
            elif current_h3 == "Trading Journal Assignment": wb["journal"] += (" " if wb["journal"] else "") + text
            elif current_h3 == "Chart Practice Assignment": wb["chart"] += (" " if wb["chart"] else "") + text
        i += 1
    flush()
    slug = re.sub(r'[^a-z0-9]+','-', title.lower()).strip('-')
    data["id"] = f"b{num:02d}-{slug}"
    return data

def main(docx_path):
    items = load_items(docx_path)
    book_starts = [idx for idx, it in enumerate(items) if it["style"]=="Heading 1" and re.match(r'^\d+\.\s', it["text"])]
    biblio_idx = next(idx for idx, it in enumerate(items) if it["style"]=="Heading 1" and it["text"]=="Bibliography")
    book_starts.append(len(items))
    books = []
    for i in range(len(book_starts)-1):
        start = book_starts[i]
        end = book_starts[i+1] if book_starts[i+1] != len(items) else biblio_idx
        books.append(parse_book(items[start:end]))
    json.dump(books, open('books_parsed.json','w'), indent=2)
    print(f"Parsed {len(books)} books -> books_parsed.json")

if __name__ == "__main__":
    if len(sys.argv) != 2:
        print(__doc__); sys.exit(1)
    main(sys.argv[1])
