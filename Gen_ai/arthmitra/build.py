import os

def build():
    # Read HTML
    with open('index.html', 'r', encoding='utf-8') as f:
        html = f.read()

    # Read CSS parts
    css_parts = []
    for i in range(1, 5):
        try:
            with open(f'styles_part{i}.css', 'r', encoding='utf-8') as f:
                css_parts.append(f.read())
        except Exception as e:
            print(f"Skipping styles_part{i}.css: {e}")
            break
    
    css = "\n".join(css_parts)
    
    # Read JS parts
    js_parts = []
    for i in range(1, 5):
        try:
            with open(f'script_part{i}.js', 'r', encoding='utf-8') as f:
                js_parts.append(f.read())
        except Exception as e:
            print(f"Skipping script_part{i}.js: {e}")
            break

    js = "\n".join(js_parts)

    final_html = html.replace('<!-- INJECT_CSS -->', f'<style>\n{css}\n</style>')
    final_html = final_html.replace('<!-- INJECT_JS -->', f'<script>\n{js}\n</script>')
    
    output_path = r'c:\Users\Hp\OneDrive\Desktop\Gen_ai\arthmitra-final.html'
    try:
        with open(output_path, 'w', encoding='utf-8') as f:
            f.write(final_html)
        print(f"Successfully built: {output_path}")
    except Exception as e:
        print(f"Error writing to target path: {e}")

if __name__ == '__main__':
    build()
