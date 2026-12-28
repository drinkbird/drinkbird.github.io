# Swap Mermaid diagrams for SVGs rendered ahead of time.
#
# A diagram in a post, page or course chapter (a ```mermaid fence or a
# <div class="mermaid">) used to need the 2.6 MB mermaid.min.js on every page
# that had one. `npm run mermaid` renders each diagram once to
# assets/mermaid/<key>.svg, and this hook puts that SVG inline in place of the
# diagram's source. The key is a hash of the source, so editing a diagram
# needs a new render.
#
# A diagram with no SVG yet is left as it is, and _includes/scripts.html loads
# Mermaid in the browser for that page as before, so nothing breaks when a new
# diagram lands before its SVG.
#
# The key must match keyFor() in scripts/render-mermaid.mjs.
require "cgi/escape"
require "digest"

module DrinkBird
  module MermaidSvg
    DIR = File.join("assets", "mermaid")
    BLOCK = %r{<pre><code class="language-mermaid">(.*?)</code></pre>|<div class="mermaid">(.*?)</div>}m

    def self.key_for(source)
      text = CGI.unescapeHTML(source).gsub("\r\n", "\n").strip
      Digest::SHA256.hexdigest(text)[0, 16]
    end

    def self.process(html, site_source)
      html.gsub(BLOCK) do |block|
        source = Regexp.last_match(1) || Regexp.last_match(2)
        key = key_for(source)
        path = File.join(site_source, DIR, "#{key}.svg")
        if File.file?(path)
          %(<figure class="mermaid-diagram" data-mermaid="#{key}">#{File.read(path, encoding: "utf-8").strip}</figure>)
        else
          block
        end
      end
    end
  end
end

Jekyll::Hooks.register [:documents, :pages], :post_convert do |doc|
  next unless doc.respond_to?(:output_ext) && doc.output_ext == ".html"
  next if doc.content.nil? || !doc.content.include?("mermaid")
  doc.content = DrinkBird::MermaidSvg.process(doc.content, doc.site.source)
end
