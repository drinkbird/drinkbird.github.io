# Lazy-load images inside post, page and course bodies.
#
# Markdown images render as plain <img> tags, so the browser fetches every
# illustration in an essay as soon as the page opens. This hook adds
# loading="lazy" and decoding="async" to body images that don't already set
# them, so images below the fold load as the reader scrolls. It runs on the
# converted body only, before the layout wraps it, so the header logo and the
# feature image (which set their own loading attribute) are left alone.
module DrinkBird
  module LazyImages
    IMG_TAG = /<img\b[^>]*>/i

    def self.process(html)
      html.gsub(IMG_TAG) do |tag|
        tag = tag.sub(/<img\b/i, '<img loading="lazy"') unless tag =~ /\sloading=/i
        tag = tag.sub(/<img\b/i, '<img decoding="async"') unless tag =~ /\sdecoding=/i
        tag
      end
    end
  end
end

Jekyll::Hooks.register [:documents, :pages], :post_convert do |doc|
  next unless doc.respond_to?(:output_ext) && doc.output_ext == ".html"
  next if doc.content.nil? || !doc.content.include?("<img")
  doc.content = DrinkBird::LazyImages.process(doc.content)
end
