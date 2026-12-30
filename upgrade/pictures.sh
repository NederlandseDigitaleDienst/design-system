#!/usr/bin/env bash
# Posts what the comparison found under the pull request, with the pictures that show most.
# In: ALL (the artifact), GH_TOKEN.
#
# This step holds the token, after a build of the project ran: see lib.sh.
source "${BASH_SOURCE[0]%/*}/lib.sh"
reset_git
use_identity

mark='<!-- nldd-upgrade-compare -->'
# In a directory of its own: a browser that ran the site wrote the other, so what is written there can be taken already.
pictures="$TOOLS/compare"
mkdir "$TOOLS/comment"
cd "$TOOLS/comment"
{
	echo "$mark"
	"$NODE" "$ACTION/findings.mjs" text "$pictures/compare.md"
	# A later run whose site does not build leaves this comment standing. prepare.sh reads the commit.
	printf '\nGemaakt van commit %s. Alle beelden: %s\n' "$(git -C "$PROJECT" rev-parse --short HEAD)" "$ALL"
} > comment.md
# Only a name as `nldd compare` writes it: it goes into a path below, and the text holds words of the site.
# None when every page is the same, and that is worth saying too.
images="$({ grep --only-matching '(\./[A-Za-z0-9_.-]*\.png)' comment.md || true; } | tr -d '()' | sed 's#^\./##')"
id="$(gh api "repos/$REPOSITORY" --jq .id)"

# Each picture goes where GitHub keeps what is attached to a comment, the address `gh --attach`
# uses. It takes the token of a person, and answers the token of an app with a 404.
hosted="$(< comment.md)"
attached=true
for image in $images; do
	status="$(curl --silent --output answer.json --write-out '%{http_code}' --request POST \
		"https://uploads.github.com/user-attachments/assets?name=$image&content_type=image/png&repository_id=$id" \
		--header "Authorization: Bearer $GH_TOKEN" --header 'Content-Type: application/octet-stream' \
		--header 'Accept: application/vnd.github+json' --data-binary "@$pictures/$image")" || status=000
	url="$(jq --raw-output '.url // empty' answer.json 2>/dev/null || true)"
	if ! [[ "$status" = 2?? && "$url" =~ ^https://github\.com/user-attachments/[A-Za-z0-9/_.-]+$ ]]; then
		echo "Attaching was refused (HTTP $status), so the pictures go to refs/nldd/pictures."
		attached=false
		break
	fi
	hosted="${hosted//"(./$image)"/"($url)"}"
done
printf '%s\n' "$hosted" > hosted.md

# Where that is refused, the pictures go in a commit of their own, on a ref that is no
# branch, and the comment points at them by that commit. A next run replaces the ref.
if [ "$attached" != true ]; then
	export GIT_INDEX_FILE="$TOOLS/pictures.index"
	git -C "$PROJECT" read-tree --empty
	for image in $images; do
		blob="$(git -C "$PROJECT" hash-object -w "$pictures/$image")"
		git -C "$PROJECT" update-index --add --cacheinfo "100644,$blob,$image"
	done
	tree="$(git -C "$PROJECT" write-tree)"
	commit="$(git -C "$PROJECT" commit-tree "$tree" -m "Beelden van de designsysteem-upgrade")"
	if git -C "$PROJECT" push --no-verify --force origin "$commit:refs/nldd/pictures"; then
		sed --regexp-extended "s#^(!\[[^]]*\]\()\./([^)]*)\)\$#\1https://github.com/$REPOSITORY/raw/$commit/\2)#" comment.md > hosted.md
	else
		echo "::warning::The pictures could not be pushed either. The comment names them, and they are in the artifact."
		sed --regexp-extended 's/^!\[([^]]*)\]\(\.\/([^)]*)\)$/Beeld `\2` in de bijlage van de run./' comment.md > hosted.md
	fi
fi
# In place of the pictures of an earlier run.
drop_comments "$NUMBER" "$mark"
gh pr comment "$NUMBER" --repo "$REPOSITORY" --body-file hosted.md
