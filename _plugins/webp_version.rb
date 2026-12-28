# Liquid filter: the WebP copy of an image in /images/, if there is one.
#
#   {% assign webp = page.image.feature | webp_version %}
#
# Returns the WebP file's name ("foo-1x.webp" for "foo-1x.jpg") when
# images/foo-1x.webp exists, and nil otherwise, so a page can offer the
# smaller file in a <picture> and keep the original as the fallback.
# `npm run webp` makes the copies (scripts/webp-images.mjs).
module DrinkBird
  module WebpVersion
    def webp_version(name)
      return nil if name.nil? || name.to_s.empty? || name.to_s.include?("://")
      name = name.to_s
      return nil if name.downcase.end_with?(".webp", ".svg", ".gif")
      webp = name.sub(/\.[^.\/]+\z/, ".webp")
      site = @context.registers[:site]
      File.file?(File.join(site.source, "images", webp)) ? webp : nil
    end
  end
end

Liquid::Template.register_filter(DrinkBird::WebpVersion)
