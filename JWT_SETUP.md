# 🔑 JWT Key Setup Required

## ⚠️ Missing Environment Variable

You're getting this error:
```
Missing environment variable `JWT_PRIVATE_KEY`
```

This is required for Convex Auth to work. Let me help you fix it.

---

## ✅ Option 1: Via Convex Dashboard (Recommended)

**Step 1: Copy the JWT Key**

I've generated a JWT private key for you. Copy this ENTIRE text (including the BEGIN and END lines):

```
-----BEGIN PRIVATE KEY-----
MIIEvQIBADANBgkqhkiG9w0BAQEFAASCBKcwggSjAgEAAoIBAQDgAyB0BXf52JZs
pzRWdptEBzfCGUCmdFJOKoyDPdfzSplQ4pvtF2rzCWqc7u/VEoGJReTKibvlLzZl
t2DzqDRTG3nJXre+mXgFsaDwnLFh47Cvc3uc89ZQPZQyiMmbunatHi1WLcNbDOR0
fYXRWG5QXicvc8nFisYZPP0QIKFlzFydoYfev/wmOgyFhImisxPbg2LlxQz37hX3
uAiSpa/lNG+GjlfYjUwSTZ4dvOnJWCPzS4DCWBhHlz7CIGeUMl2fn4bA09eT995s
5raHEQ2h4+cSgzl57x/xRnvyRV19BsQ432AKdTYshZsXKR/4iwQPDkRckYY/24Mz
OHmZCQ1LAgMBAAECggEAWFSjTVyCrIAdAIcF+joWi0KVV/IBLiGb+rqIYY/XQVXf
EqfoeBrNzzudUHhfFZOQhIKM7thUwNBXENC4aBuhVkv1P9QbfAqj6wrZvUbsIv9X
Qje1PHRhw44ki7CoXsGt3iGSGvM8nwB8bPq584x9Iy+dH/b2TvCjoHwOBXf4bFzm
IUqBBL0xbvDTySb965duKIphwDIx7sTNxG2Uy5rSPvNIOeIOb8LSImguwL9xhbyi
crikOiiXy1gCRThgCAzvQds2cqunpJKlemw5DrJF8/LWkWf6OOsrXL9E4CgUtHx/
Gywjc+b0JMs/L5pr8PD4s5eWu8QPUFByvOewzY1PcQKBgQDycDfVOHBoeOUH6y1D
AfcURtEecosochnL8suPUU9a3BAWhqp5/h3kzOhu155twnXFcFfFk91AktKwGJnR
B9E3Ov5NBqu8Jc/Onmm0u3FKsxJCHC5V6rw0UTPjmzFn0cHjbHpx5Uxj4zc4zAXF
UHcIFWjMaBhpRW7ddZcxMkXeLwKBgQDsiwqdFMO8sCSWqZG2dv7UQDCXH3BRIGGC
QVvjYVGZMZWa8czrmuc2PgWTrOze65SuhYloI3nF70vm1h4klNmJ8bENhrO5ZQ9B
d2oXTYrpfHjRozErlul94i5viBrdoW4Xs+S3TZzsZumTvNPKcjfUOa2bvjzkRUJl
dHUadpd3pQKBgGGAWiQJZ8PMYyf1ICXjw2/HL1EUdfzVLqTER7Oi2sxK1rmIfUVE
utcKxavWUaQI4f5+uP4AAqp2of8qVaoof667rgxiU2z+s/1/3jlObTjCneQymzv4
hKpxwfGWt57uUBDbzr7BniBKACp6exOo0cZRfe0/LBoiT30HTr/9XPYHAoGBAIcU
+CCwZP9yT9LCT3Y2ClzHs3f5+jg6F7U9Ae6d+u1TRa5Qe8folDWDwceNr0+2lRf9
JnUUHUyN1Xijul8Fqh1+qq+gxy4OqmGmgi2AmN2xuYVufnv4GKtM6VvEDCOZNrfO
gcS0S/Ms6iL2aLRp+bv2nFAemcN6UeqCUQWlx+YJAoGAFQhkJu66LohAhMSvvXKO
6MKxr/td+UZiqKLEn1SsPZpg4Irp4fBhqZVNmbEfcUxSgo/Fr5+v5N/pjbVzq9lU
GiN8mTL7llVCuClrEB8jwUPqM3bXJJy/zr4Ue92vBezJO1ppdql3or/xC2z2QPfg
gJLXuW/8OnqIvNyLQhnFCpM=
-----END PRIVATE KEY-----
```

**Step 2: Add to Convex Dashboard**

1. Go to https://dashboard.convex.dev
2. Select your project
3. Click **"Settings"** (in the left sidebar)
4. Click **"Environment Variables"** tab
5. Click **"Add Environment Variable"**
6. Set:
   - **Name**: `JWT_PRIVATE_KEY`
   - **Value**: Paste the entire key (including BEGIN and END lines)
7. Click **"Save"**

**Step 3: Restart Your Server**

```bash
# Stop npx convex dev (Ctrl+C)
# Then restart it:
cd /home/zahra/Desktop/convexTest/currency-exchange
npx convex dev
```

---

## ✅ Option 2: Via Command Line (If Dashboard doesn't work)

Run these commands:

```bash
cd /home/zahra/Desktop/convexTest/currency-exchange

# Copy the key from the file
cat /tmp/jwt_key.pem

# Then manually set it (you'll need to paste the key when prompted)
npx convex env set JWT_PRIVATE_KEY
# Paste the entire key including BEGIN and END lines
# Press Enter
```

---

## 🔍 Verify It Worked

After setting the key:

1. **Check environment variables:**
```bash
cd /home/zahra/Desktop/convexTest/currency-exchange
npx convex env list
```

You should see `JWT_PRIVATE_KEY` in the list.

2. **Test the app:**
- Go to http://localhost:3000
- Try signing up or logging in
- Should work without the JWT error! ✅

---

##  📝 What is JWT_PRIVATE_KEY?

- **JWT** = JSON Web Token
- **Purpose**: Signs authentication tokens securely
- **Security**: Keep this key private! Never commit it to git
- **Uniqueness**: Each project should have its own key

---

## 🐛 Troubleshooting

### Error persists after setting key

1. Make sure you copied the ENTIRE key (including BEGIN/END lines)
2. Restart `npx convex dev`
3. Clear browser cache and try again

### Can't access Convex Dashboard

Run in terminal:
```bash
npx convex dev
```

This will give you a link to your dashboard.

### Key is showing as "undefined"

Make sure there are no extra spaces or line breaks when pasting.

---

**After setting the JWT key, authentication will work perfectly! 🎉**

