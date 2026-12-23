source "https://rubygems.org"

# Core gems
gem "jekyll", "~> 4.4"
gem "webrick", "~> 1.8"

# Tema compartido de Since (diseño): la gema git con su etiqueta.
gem "since-tema", git: "https://github.com/Klerpson/since-tema.git", ref: "869742aae2ddb2193c334226b12078b513e31b06" # v0.11.11 (sin etiqueta: el proxy no deja subir tags)

# Platform specific
platforms :windows do
  gem "wdm", ">= 0.1.0"
end

# Compatibility
gem "public_suffix", "~> 5.1"
# liquid 4.0.4 la carga; desde Ruby 3.4 ya no viene incluida
gem "bigdecimal"
group :jekyll_plugins do
  gem "jekyll-redirect-from"
end
