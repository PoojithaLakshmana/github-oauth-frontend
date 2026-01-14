import { prisma } from "@/lib/prisma";
import { NextRequest, NextResponse } from "next/server";

export async function GET(req: NextRequest) {
  try {
    const { searchParams } = new URL(req.url);
    const code = searchParams.get("code");

    if (!code) {
      return NextResponse.json(
        { error: "No code provided" },
        { status: 400 }
      );
    }

    // 1️⃣ Exchange code for access token
    const tokenResponse = await fetch(
      "https://github.com/login/oauth/access_token",
      {
        method: "POST",
        headers: {
          Accept: "application/json",
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          client_id: process.env.GITHUB_CLIENT_ID,
          client_secret: process.env.GITHUB_CLIENT_SECRET,
          code,
        }),
      }
    );

    const tokenData: {
      access_token?: string;
    } = await tokenResponse.json();

    if (!tokenData.access_token) {
      return NextResponse.json(
        { error: "Failed to get access token", tokenData },
        { status: 500 }
      );
    }

    // 2️⃣ Fetch GitHub user profile
    const userResponse = await fetch("https://api.github.com/user", {
      headers: {
        Authorization: `Bearer ${tokenData.access_token}`,
        Accept: "application/json",
      },
    });

    const userData: {
      id: number;
      login: string;
      avatar_url: string | null;
    } = await userResponse.json();

    // 3️⃣ Save or update user in DB
    const existingUser = await prisma.user.findUnique({
      where: { githubId: userData.id },
    });

    const user = existingUser
      ? await prisma.user.update({
          where: { githubId: userData.id },
          data: {
            username: userData.login,
            avatarUrl: userData.avatar_url,
            accessToken: tokenData.access_token,
          },
        })
      : await prisma.user.create({
          data: {
            githubId: userData.id,
            username: userData.login,
            avatarUrl: userData.avatar_url,
            accessToken: tokenData.access_token,
          },
        });

    // 4️⃣ Final response
    return NextResponse.json({
      success: true,
      user,
    });
  } catch (error) {
    console.error("OAuth error:", error);
    return NextResponse.json(
      { error: "Internal server error" },
      { status: 500 }
    );
  }
}
