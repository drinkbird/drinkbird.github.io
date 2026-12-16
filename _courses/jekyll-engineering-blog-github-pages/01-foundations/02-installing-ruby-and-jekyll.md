---
chapter_id: 2
chapter_slug: installing-ruby-and-jekyll
chapter_title: "Installing Ruby and Jekyll locally (just enough Ruby)"
chapter_summary: "Walks through installing Ruby 3.4 under rbenv on macOS and Linux, or with RubyInstaller or WSL on Windows, explains why the system Ruby is off-limits and why 3.4 rather than 4.0, and scaffolds a working site with `jekyll new` plus the `bundle add bigdecimal` fix current Rubies need. Covers Bundler and the Gemfile at surface level only, and establishes the `bundle exec jekyll serve` habit."
---

{% raw %}
## What you'll learn
- Why not to use the Ruby that came pre-installed on your machine.
- How to install a managed Ruby with `rbenv` on macOS and Linux, and with RubyInstaller or WSL on Windows.
- The minimum Bundler and `Gemfile` model you need - and no more.
- How to scaffold a working Jekyll site with `jekyll new`, fix the one gem current Rubies leave out, and confirm it builds.

## Concepts

Jekyll is a Ruby program, distributed as a "gem" (Ruby's name for a package). To run it you need a Ruby interpreter, the `gem` command, and Bundler - the dependency manager that pins versions. Setup is the part of Jekyll most likely to bite you, almost entirely because of how Ruby is installed on the system.

macOS ships a system Ruby under `/usr/bin/ruby`, owned by the operating system. Installing gems into it requires `sudo`, the version is whatever Apple decided to ship, and Apple has said it may remove it in a future release - see [Apple's deprecation notice for scripting language runtimes](https://developer.apple.com/documentation/macos-release-notes/macos-catalina-10_15-release-notes#Scripting-Language-Runtimes). Most Linux distros are friendlier but pin you to whatever the package maintainer chose. The right move is to install Ruby into your home directory under a version manager. Don't touch the system Ruby; pretend it isn't there.

The version manager this course uses is [`rbenv`](https://github.com/rbenv/rbenv): it installs several Rubies side by side, switches between them per directory via a `.ruby-version` file, and shims the `ruby`, `gem`, `bundle`, and `jekyll` commands so the right version runs in the right project. If you already manage Node, Python, and Go with one tool, [`asdf`](https://asdf-vm.com/) or [`mise`](https://mise.jdx.dev/) do the same job for Ruby too. If you use asdf, version 0.16 replaced `asdf global` and `asdf local` with [`asdf set`](https://asdf-vm.com/guide/upgrading-to-v0-16), so older tutorials won't match.

Which Ruby? Use the newest **Ruby 3.4**. It is a supported stable branch and every gem in this course installs on it. Ruby 4.0 also runs Jekyll 4.4, but one image plugin used in Module 4 doesn't support it yet. Ruby 3.3 is close to its end of life, so don't start a new site on it. The [Ruby branch status page](https://www.ruby-lang.org/en/downloads/branches/) shows where each branch stands.

Once Ruby is in place, `gem install bundler` gives you Bundler. Bundler reads a `Gemfile` (a small Ruby DSL listing your dependencies) and resolves a consistent set of versions into `Gemfile.lock`. For a Jekyll project this matters because plugin versions need to agree with your Jekyll version. Commit both files. Run `bundle install` once after cloning a Jekyll project, and run `bundle exec jekyll serve` instead of `jekyll serve` so Bundler chooses the right versions. That's the entire Ruby toolchain you need to know about. The [official Jekyll installation guide](https://jekyllrb.com/docs/installation/) covers platform-specific snags.

`jekyll new mysite` scaffolds a project: a `Gemfile`, a `_config.yml`, a sample post, an About page, and a dependency on the [`minima`](https://github.com/jekyll/minima) theme. Minima is good enough to publish, and we'll customize or replace it in Module 3. For now, the goal is a green build and a working preview at `http://127.0.0.1:4000`.

## Walkthrough

### macOS with `rbenv`

```bash
# Install rbenv and ruby-build via Homebrew.
brew install rbenv ruby-build

# Wire rbenv into the shell so its shims take precedence over system Ruby.
echo 'eval "$(rbenv init - zsh)"' >> ~/.zshrc
exec zsh

# A version prefix installs the latest release of that branch.
rbenv install 3.4
rbenv versions          # shows the exact version, e.g. 3.4.13
rbenv global 3.4.13     # use the version rbenv versions printed

# Sanity check - should NOT report /usr/bin/ruby.
which ruby
ruby --version
```

### Linux (Debian/Ubuntu) with `rbenv`

```bash
# Build tools ruby-build needs to compile Ruby. Without them,
# compilation fails partway.
sudo apt-get update
sudo apt-get install -y git curl autoconf bison build-essential \
  libssl-dev libyaml-dev libreadline-dev zlib1g-dev libncurses-dev \
  libffi-dev libgdbm-dev

git clone https://github.com/rbenv/rbenv.git ~/.rbenv
git clone https://github.com/rbenv/ruby-build.git ~/.rbenv/plugins/ruby-build

echo 'export PATH="$HOME/.rbenv/bin:$PATH"' >> ~/.bashrc
echo 'eval "$(rbenv init - bash)"' >> ~/.bashrc
exec bash

rbenv install 3.4
rbenv versions
rbenv global 3.4.13     # the version rbenv versions printed
```

### Windows

You have two good routes. The native one is [RubyInstaller](https://rubyinstaller.org/downloads/): download the **Ruby+Devkit 3.4.x (x64)** installer and leave the "run `ridk install`" box ticked at the end. In the console that opens, pick the MSYS2 and MINGW development toolchain option, so gems with native extensions can compile. Then open a new terminal and carry on with the next section. The other route is WSL 2 with Ubuntu, then the Linux steps above. WSL is closer to what CI runs, and file watching is faster if the site lives inside the Linux filesystem rather than under `/mnt/c`.

### Install Jekyll and scaffold a site

```bash
gem install bundler jekyll

# Creates ./mysite with a Gemfile, _config.yml, a sample post under
# _posts/, and the minima theme as a dependency.
jekyll new mysite
cd mysite

# Pin this project's Ruby so future shells get the right interpreter.
rbenv local 3.4.13      # writes .ruby-version

# Ruby 3.4 moved bigdecimal out of the default gems, and Liquid 4
# still requires it. Without this line the first build fails.
bundle add bigdecimal

# Build and serve at http://127.0.0.1:4000. --livereload refreshes
# the browser whenever a source file changes.
bundle exec jekyll serve --livereload
```

`bundle add` also runs `bundle install`, so there's no separate install step. Open the URL. You should see a Minima-styled page with one sample post titled "Welcome to Jekyll!". Stop the server with `Ctrl+C`. That's the toolchain working end to end.

### One paragraph on the `Gemfile`

Open `Gemfile` in the scaffold. Without its comments, it reads:

```ruby
source "https://rubygems.org"
gem "jekyll", "~> 4.4.1"
gem "minima", "~> 2.5"
group :jekyll_plugins do
  gem "jekyll-feed", "~> 0.12"
end
# ...platform-specific lines for Windows and JRuby...
gem "bigdecimal", "~> 4.1"   # added by bundle add
```

`source` is the package registry. Each `gem` line declares a dependency and a version constraint (`~> 4.4.1` means "4.4.1 or a later 4.4.x, but not 4.5"). The `:jekyll_plugins` group is special - Jekyll auto-loads anything in it. You'll add to this file in later chapters; for now, knowing it exists and that `bundle install` consumes it is enough.

## Common pitfalls

| Pitfall | Why it happens | Fix |
|---|---|---|
| `gem install` asks for `sudo` or fails with "permission denied". | You're installing into the system Ruby in `/usr/bin/`. | Install a managed Ruby with `rbenv` and ensure `which ruby` shows your home directory. |
| The first build fails with `cannot load such file -- bigdecimal (LoadError)`. | On Ruby 3.4 and later, bigdecimal is no longer loaded unless the `Gemfile` lists it, and Liquid 4 requires it. | Run `bundle add bigdecimal`. On Ruby 4.0, an older `Gemfile.lock` can fail the same way on `logger`: run `bundle update listen` or `bundle add logger`. |
| Bundler prints `[DEPRECATED] Platform :mingw, :x64_mingw, :mswin will be removed`. | Bundler 4 renamed the Windows platforms, and the `jekyll new` template still uses the old names. | It's only a warning. To silence it, replace those three names with `:windows` in the `Gemfile`. |
| `jekyll serve` runs an old Jekyll despite the `Gemfile` pinning a new one. | The bare `jekyll` command resolves to whatever gem version is first on `PATH`, ignoring `Gemfile.lock`. | Use `bundle exec jekyll serve` so Bundler picks the pinned version. |
| The wrong Ruby is active after switching projects. | No `.ruby-version` in the project directory, so `rbenv` falls back to the global one. | Run `rbenv local <version>` in each project and commit `.ruby-version`. |
| `rbenv install` fails with an OpenSSL error on Linux. | Missing build dependencies; `ruby-build` compiles from source. | Install the packages listed above (`libssl-dev`, `libyaml-dev`, etc.) and retry. |

## Exercises

1. Install `rbenv` (or RubyInstaller on Windows), then install the latest Ruby 3.4. Confirm `which ruby` (or `where ruby` on Windows) points at the Ruby you installed, not a system copy.
2. Run `jekyll new mysite` and then `bundle exec jekyll build` *before* adding bigdecimal. Read the error, run `bundle add bigdecimal`, and build again. Then serve the site, find the sample post in `_posts/`, edit its title, and watch the live reload pick it up.
3. Inside `mysite`, run `bundle exec jekyll --version` and `jekyll --version` separately. Are they the same? Explain in one sentence why they might differ.

## Recap & next

- The system Ruby is off-limits; install Ruby 3.4 under a version manager in your home directory, or with RubyInstaller on Windows.
- Install Bundler once; from then on use `bundle exec` to run Jekyll with the gems pinned in `Gemfile.lock`.
- `jekyll new mysite` plus `bundle add bigdecimal` gives you a working Minima-themed site you can serve locally with one command.
- Pin a Ruby per project with `rbenv local` and commit `.ruby-version` so collaborators and CI don't drift.
- The `Gemfile` is the project's dependency manifest - surface knowledge is enough at this stage.

Next, **Anatomy of a Jekyll site: directory layout and `_config.yml`** - open up the scaffolded site and learn what every directory and the central config file do.
{% endraw %}
