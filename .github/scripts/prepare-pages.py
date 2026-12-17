import os
from pathlib import Path
from urllib.parse import urlsplit


# Sites supplies the source. Apply the GitHub Pages settings to the deployed copy.
sites_url = "https://jamin-yu-vfx.oakencoach16.chatgpt.site/"
pages_url = os.environ["PAGES_URL"].rstrip("/") + "/"
parsed_url = urlsplit(pages_url)
if parsed_url.scheme != "https" or not parsed_url.netloc:
    raise ValueError("PAGES_URL must be a public HTTPS URL")

default_language = """  <script>
    {
      const url = new URL(window.location.href);
      if (!["ja", "ko", "en"].includes(url.searchParams.get("lang"))) {
        url.searchParams.set("lang", "ja");
        history.replaceState(history.state, "", url);
      }
    }
  </script>
"""

for page in sorted(Path("dist").glob("*.html")):
    html = page.read_text(encoding="utf-8")
    charset = '<meta charset="utf-8">'
    if charset not in html:
        raise ValueError(f"Missing charset in {page}")
    # Supply the default before the existing language picker initializes.
    html = html.replace(charset, charset + "\n" + default_language.rstrip("\n"), 1)
    head, end_head, body = html.partition("</head>")
    html = head.replace(sites_url, pages_url) + end_head + body
    page.write_text(html, encoding="utf-8")
