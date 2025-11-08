#!/bin/bash

echo "🚀 Pushing to GitHub..."
echo ""
echo "You'll be asked for:"
echo "  Username: zahrashariati"
echo "  Password: [Your Personal Access Token]"
echo ""
echo "📝 Don't have a token? Get one here:"
echo "   https://github.com/settings/tokens"
echo "   → Generate new token (classic)"
echo "   → Check 'repo' permissions"
echo "   → Copy the token"
echo ""
echo "Starting push..."
echo ""

git push -u origin main
