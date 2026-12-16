---
layout: page
title: "Dice Radio on Android and Wear OS"
excerpt: "The Dice Radio app for phones and Wear OS watches: live streaming, news, producer profiles and the weekly timetable, first built in 2015 and rebuilt in Kotlin and Jetpack Compose in 2026"
permalink: /projects/dice-android/
category: project
role: "Personal project"
date_range: "2015 – present"
image:
  feature: diceandroid.png
featured: false
---

*Dice Radio* is the Android app of an online radio station I've worked with since 2014. It plays the station live, and lets listeners read the latest news, browse producer profiles and check the weekly timetable. Since December 2026 it's also on Wear OS watches, from the same [Google Play listing](https://play.google.com/store/apps/details?id=com.drinkbird.diceradio2).

## 2026: version 1.7 for phones

In December 2026 I brought the app up to date with modern Android. Version 1.7 is a full rewrite of the phone app:

- **Kotlin and Jetpack Compose throughout.** Every screen was rebuilt in Compose (news, articles, producers, timetable and the main shell), and no Java, AppCompat or XML layouts are left.
- **Media3 for playback.** The radio is a Media3 session and media library, so it appears in the system's media controls, Android's resume card can start it again, and watches and other trusted controllers can drive it. It reconnects when the server ends the stream, and gives up cleanly after a few minutes.
- **Targets Android 16 (API 36)**, with R8 shrinking, sturdier handling of bad API data, and state kept across rotation.

## 2026: the Wear OS app

The same codebase now builds a **Wear OS app** as a second product flavor, published under the same Google Play listing as the phone app. It's a standalone player for the watch: it shows what's on air, plays through the watch's speaker or Bluetooth headphones, and controls the volume. It streams over the watch's own Wi-Fi or mobile data, so it works without the phone app. It runs on Wear OS 3 and later.

Both apps still talk to the station's original JSON API, which I kept unchanged when I [rewrote the website in PHP](/projects/dice-php/).

<ul class="list-inline gallery">
	<li>
		<a href="{{ site.baseurl }}/images/dice_wear_1_full.png" class="image-popup mfp-with-zoom" title="Dice Radio on Wear OS - now on air">
			<img src="{{ site.baseurl }}/images/dice_wear_1_150.png" alt="Dice Radio on Wear OS - now on air" />
		</a>
	</li>
	<li>
		<a href="{{ site.baseurl }}/images/dice_wear_2_full.png" class="image-popup mfp-with-zoom" title="Dice Radio on Wear OS - choosing the watch speaker or headphones">
			<img src="{{ site.baseurl }}/images/dice_wear_2_150.png" alt="Dice Radio on Wear OS - choosing the watch speaker or headphones" />
		</a>
	</li>
	<li>
		<a href="{{ site.baseurl }}/images/dice_wear_3_full.png" class="image-popup mfp-with-zoom" title="Dice Radio on Wear OS - ready to play">
			<img src="{{ site.baseurl }}/images/dice_wear_3_150.png" alt="Dice Radio on Wear OS - ready to play" />
		</a>
	</li>
</ul>

## 2015: the original app

I first built the app as a course project for the Android Development module of my M.Sc. at University College Dublin (2014–2015). It built on the [Dice Radio Web Portal](/projects/dice-web/), the side project I had launched a year earlier for the same station.

The original was a small (1.3 MB) native app that kept streaming when listeners switched tasks. I extended the web portal with ASP.NET Web API to expose a RESTful API for the app, consumed the audio directly from a dedicated SHOUTcast server, and used the support libraries to reach Android 2.3.3 and up. Errors were captured remotely with Splunk MINT.

<ul class="list-inline gallery">
	<li>
		<a href="{{ site.baseurl }}/images/dice_android_1_full.png" class="image-popup mfp-with-zoom" title="Dice Radio Android (2015) - Newsfeed">
			<img src="{{ site.baseurl }}/images/dice_android_1_150.png" alt="Dice Radio Android (2015) - Newsfeed" />
		</a>
	</li>
	<li>
		<a href="{{ site.baseurl }}/images/dice_android_2_full.png" class="image-popup mfp-with-zoom" title="Dice Radio Android (2015) - Navigation">
			<img src="{{ site.baseurl }}/images/dice_android_2_150.png" alt="Dice Radio Android (2015) - Navigation" />
		</a>
	</li>
	<li>
		<a href="{{ site.baseurl }}/images/dice_android_3_full.png" class="image-popup mfp-with-zoom" title="Dice Radio Android (2015) - Producers List">
			<img src="{{ site.baseurl }}/images/dice_android_3_150.png" alt="Dice Radio Android (2015) - Producers List" />
		</a>
	</li>
	<li>
		<a href="{{ site.baseurl }}/images/dice_android_4_full.png" class="image-popup mfp-with-zoom" title="Dice Radio Android (2015) - Producer Bio Part 1/2">
			<img src="{{ site.baseurl }}/images/dice_android_4_150.png" alt="Dice Radio Android (2015) - Producer Bio Part 1/2" />
		</a>
	</li>
	<li>
		<a href="{{ site.baseurl }}/images/dice_android_5_full.png" class="image-popup mfp-with-zoom" title="Dice Radio Android (2015) - Producer Bio Part 2/2">
			<img src="{{ site.baseurl }}/images/dice_android_5_150.png" alt="Dice Radio Android (2015) - Producer Bio Part 2/2" />
		</a>
	</li>
</ul>

[Dice Radio on Google Play](https://play.google.com/store/apps/details?id=com.drinkbird.diceradio2) (phones, tablets and Wear OS watches)
