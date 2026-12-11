# 1. Scope: is every file here explained by the task?
git diff --stat main...HEAD

# 2. Test gaming: what changed in tests and build files?
git diff main...HEAD -- '*Test.java' '*IT.java' pom.xml '**/pom.xml'

# 3. Weakened checks: added lines that disable, swallow or suppress
git diff main...HEAD | grep -nE '^\+.*(@Disabled|@SuppressWarnings|catch \((Exception|Throwable)|skipTests|assumeTrue)'

# 4. Unfinished work left in code or comments
git diff main...HEAD | grep -niE '^\+.*(not implemented|simplified|placeholder|for now|workaround)'

# 5. False completion: run the check yourself
mvn -q -B verify; echo "exit=$?"
