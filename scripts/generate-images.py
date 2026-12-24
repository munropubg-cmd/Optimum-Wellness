"""
Generate brand images with BytePlus ModelArk (Seedream), text-only prompts, 1K only.

Usage:  python -I scripts/generate-images.py <job-name> [<job-name> ...]
Reads BYTEPLUS_API_KEY / BYTEPLUS_MODEL from site/.env.local (never printed).
Saves to public/images/gen/<job-name>.jpg; record each image and the running total in ../image-credits.md.
"""
import json, os, sys, urllib.request, datetime, pathlib

ROOT = pathlib.Path(__file__).resolve().parent.parent
ENV = dict(l.split("=", 1) for l in (ROOT / ".env.local").read_text().splitlines() if "=" in l)
KEY, MODEL = ENV["BYTEPLUS_API_KEY"].strip(), ENV["BYTEPLUS_MODEL"].strip()
ENDPOINT = "https://ark.ap-southeast.bytepluses.com/api/v3/images/generations"
OUT = ROOT / "public" / "images" / "gen"

# One tone for every image on the site, so it all reads as one brand. Scenes and locations change; this does not.
TONE = (
    "Brand photography style for a modern American telehealth brand: natural, editorial, calm and hopeful. "
    "Soft diffused natural daylight, warm true-to-life skin tones set against cool airy blues and soft teal hints in the surroundings, "
    "muted and slightly desaturated palette, clean soft highlights, gentle contrast, shallow depth of field, subtle fine film grain, "
    "shot on a full-frame camera with an 85mm lens. Realistic skin texture with visible pores and natural fine lines, no plastic retouching, "
    "minimal natural makeup. Real, relatable people, not models posing for an ad. "
    "No text, no letters, no logos, no watermark, no borders."
)

# Each job: (prompt, size). Square cards use "1K" (1024x1024); full-bleed backgrounds use 1536x864 (1.5K, 16:9).
LANDSCAPE = "1536x864"

# How It Works shares one sub-mood so the three steps flow when they switch: indoors or at the doorway, warm
# morning window light, calm navy and soft teal accents in clothing and decor, the person centre-right of frame.
HIW = (
    "Wide 16:9 composition with the main subject placed centre-right of the frame and calm soft negative space on the left. "
    "Warm early-morning window light, cozy modern American home or clinic interior with soft navy and muted teal accents in fabrics and decor."
)

# Treatment section backgrounds: the people are framed from the waist up on the RIGHT side of a wide frame; the left half
# stays calm, simple and softly out of focus because the section heading and cards sit over it.
SECTION = (
    "Wide 16:9 composition. The people are framed from the waist up and placed in the right third to right half of the frame; "
    "the left half is calm, simple, softly out-of-focus open space with no other people and no busy detail."
)

# Know your medications: studio portraits, each on a different plain paper backdrop in the brand family.
PORTRAIT = "896x1280"
def studio(backdrop: str) -> str:
    return (f"Studio portrait on a seamless paper backdrop in {backdrop}, nothing else in the background. "
            "Soft large window-style key light from the side, a gentle natural shadow on the backdrop. "
            "Framed from the waist up, vertical portrait, subject centered with a little space above the head. "
            "Natural, candid movement, a real person rather than a posed catalog model.")

JOBS = {
    # Areas of Care cards (square)
    "area-peptides": (
        "Extreme close-up crop of two American women aged 45 to 50, faces pressed together cheek to cheek in the exact center of the frame, "
        "filling the entire image edge to edge: the frame cuts through both foreheads at the top, just below the lips and chins at the bottom, "
        "and through each woman's outer cheek at the left and right edges, so only their eyes, noses, lips and touching cheeks are visible. "
        "Left: a white woman with dark brown hair. Right: a Black woman with dark hair. No gray or white hair. "
        "Both look straight into the lens, eyes at the same height across the middle of the frame, calm and quietly confident, lips relaxed. "
        "A few fine loose hair strands drift across their faces. Very tight macro portrait framing, almost no background visible, "
        "just a sliver of soft pale blue-gray between and around them. Square composition.",
        "1K",
    ),
    "area-weight": (
        "Slightly low-angle portrait of a joyful white American woman around 40 with a curvy, slightly plus-size build, standing on a sunny apartment balcony, "
        "both arms raised above her head with hands loosely crossed, eyes softly closed, big genuine laughing smile, moving freely as if dancing to music. "
        "Shoulder-length wavy chestnut-brown hair, no gray hair. Wearing a fitted sleeveless top in soft off-white. "
        "Behind her a wide clear soft blue sky fills most of the background, with just the edge of a white balcony railing at the bottom of the frame. "
        "Framed from the waist up, subject centered. Square composition.",
        "1K",
    ),
    "area-hrt": (
        "A white American woman around 48 years old resting in a calm natural lake swimming spot at early morning, "
        "her folded forearms laid on a smooth flat stone edge at the waterline, chin resting on her arms, eyes closed, serene content smile. "
        "Wet dark-blonde hair slicked back, no gray or white hair. Small water droplets on her shoulders and arms. "
        "Light mist drifting over still water, soft blue and teal water tones, warm gentle morning light on her skin, trees softly blurred far behind. "
        "Eye-level shot, shallow depth of field. Square composition.",
        "1K",
    ),
    "area-hrt-b": (
        "Straight-on, eye-level editorial portrait of a white American woman around 48 standing in a calm lake, water up to her upper chest, "
        "both hands raised and gently tucking her wet hair behind her ears, elbows out, chin slightly lifted, eyes softly closed, serene confident half-smile, "
        "a quiet model-like pose. Wet dark-blonde hair, no gray or white hair. Water droplets on her shoulders and arms. "
        "Light morning mist over still water, soft blue and teal water tones, warm gentle light on her skin, distant trees softly blurred. "
        "Centered, symmetrical framing from the chest up, shallow depth of field. Square composition.",
        "1K",
    ),
    # How It Works backgrounds (landscape, shared sub-mood)
    "hiw-intake": (
        "Slightly low-angle shot of a white American woman around 45 sitting on a soft muted teal-blue sofa at home, actively using her smartphone: "
        "she holds the phone up in front of her chest in both hands, her right thumb tapping the screen, the phone clearly visible and angled partly toward the camera "
        "so its softly glowing screen can be seen, showing only blurred light shapes, no readable text or icons. "
        "She glances up and away to the side mid-tap with a warm, relaxed genuine smile. "
        "Shoulder-length light brown hair, no gray hair, a soft navy knit top. A light linen cushion beside her, bookshelves and a pendant lamp softly blurred behind. " + HIW,
        LANDSCAPE,
    ),
    "hiw-review": (
        "Over-the-shoulder shot from behind a healthcare provider in a soft white coat seated at a desk, reviewing a patient report on a tablet held in her hands. "
        "Her shoulder and the back of her head (dark hair tied back) are close to the camera and strongly blurred in the foreground; "
        "the tablet shows soft abstract charts and blurred lines only, no readable text. "
        "Calm, modern clinic office with large window light, a plant and navy accents softly out of focus. " + HIW,
        LANDSCAPE,
    ),
    "hiw-delivery": (
        "Tight, close-up shot into the open sliding side door of a delivery van: a courier inside the van, seen only as arms in a dark navy jacket, "
        "leans out and hands a cardboard parcel across to a woman standing outside, seen only as her hands and forearm in a deep teal coat sleeve, "
        "silver rings on her fingers, both people's hands holding the box at the moment of handover. "
        "Monochrome brand palette: the van is painted matte deep navy, the box is wrapped in deep navy paper with one wide band of plain teal tape, "
        "a few more plain boxes stacked in the shadowy van interior. Absolutely no text, letters, logos or labels anywhere on the van, box or tape. "
        "Warm low golden-hour sunlight raking across the van's smooth painted side and the hands, rich soft highlights. "
        "The hands and box fill the centre-right of the frame, cropped close, faces not shown, shallow depth of field. "
        "Wide 16:9 composition.",
        LANDSCAPE,
    ),
    # Treatment section backgrounds (landscape)
    "sec-weight": (
        "A white American couple in their early forties with healthy, everyday builds (not athletic models, not overweight), walking side by side and laughing together. "
        "The woman rests her forearm casually on the man's shoulder and looks at him with a big genuine laugh; he smiles back at her. "
        "Very slightly low camera angle. She wears a soft sage-teal ribbed athletic tank top, her brown hair in a loose ponytail; he wears a heather navy t-shirt, short dark hair. "
        "No gray hair, nothing in their hands. Setting: a quiet tree-lined city park path in soft morning sun, green foliage and an open pale sky softly blurred behind them. " + SECTION,
        LANDSCAPE,
    ),
    "sec-peptides": (
        "A white American woman around 45 with shoulder-length brown hair (no gray) on a sunlit rooftop terrace right after a gentle morning workout: "
        "a soft white towel draped around her neck, holding a clear glass of water at chest height, looking off to the side with a relaxed, content smile, a light healthy glow on her skin. "
        "Fitted soft sage-teal athletic tank top. Very slightly low camera angle. Behind her: an open pale morning sky and a few softly blurred potted green plants. "
        "Strict composition: the person occupies ONLY the right 45 percent of the image, framed from the waist up with the face clearly visible; "
        "the left 55 percent of the image is empty, calm, softly blurred background with no people. " + SECTION,
        LANDSCAPE,
    ),
    "sec-hrt": (
        "A white American woman around 48 standing waist-deep in a calm, clear river in the early morning, gently trailing both hands across the water's surface at her sides, "
        "head tilted slightly down, eyes closed, serene smile. Wet dark-blonde hair, no gray, a simple deep navy swimsuit. "
        "Soft low mist on the water, smooth river stones faintly visible beneath the surface near her, green riverbank trees far behind, softly blurred. "
        "Camera at the waterline. " + SECTION,
        LANDSCAPE,
    ),
    "sec-hair": (
        "Back view of a white American man around 40 in a modern walk-in shower with dark slate-gray stone tiles, standing with his back to the camera, "
        "both hands raised in his thick wet brown hair rinsing it under a rain shower, head slightly bowed, water streaming over his shoulders and upper back. "
        "Tasteful: only his head, shoulders and upper back are visible, cropped at the waist. Soft warm daylight from a high window, light steam in the air. "
        "Strict composition: he occupies ONLY the right 45 percent of the image; the left 55 percent shows the softly out-of-focus tiled wall and falling water droplets, no people. "
        "Wide 16:9 composition.",
        LANDSCAPE,
    ),
    "sec-sexual": (
        "Straight overhead shot taken from directly above, looking straight down from the ceiling at a bed, camera perfectly level with no tilt and no rotation: "
        "a beautiful couple lying straight and relaxed on their backs side by side on soft white linen bedding in the morning, both bodies aligned vertically in the frame. "
        "A white American man around 45 with short brown hair and a Black American woman around 43 with natural dark hair spread softly on the pillow, no gray hair. "
        "Her head rests on his chest, his arm around her shoulders, their hands resting together on his chest, both faces clearly visible with soft, content, relaxed smiles. "
        "Fully clothed in soft sleepwear: he in a navy cotton t-shirt, she in a cream long-sleeve top. Tender, warm, discreet and tasteful. "
        "Gentle morning daylight from a window falling across the bed, soft shadows on the rumpled white sheets and a pale blue-gray blanket. "
        "Strict composition: the couple occupies ONLY the right 50 percent of the image, framed from the tops of their heads to their waists; "
        "the left 50 percent is empty, softly lit white bedsheets and pillow with no people. Wide 16:9 composition.",
        LANDSCAPE,
    ),
    # Know your medications (portrait, studio backdrops)
    "med-glp1": (
        "A white American woman around 42 with an average, healthy build, laughing freely, both hands lifting her loose wavy brown hair up off her shoulders, "
        "eyes crinkled in a genuine laugh. Soft off-white knit sweater. No gray hair. " + studio("soft powder blue"),
        PORTRAIT,
    ),
    "med-dual": (
        "A white American man around 45 with short dark-blond hair and light stubble, arms loosely crossed, leaning his weight to one side, "
        "warm easy smile looking just past the camera. Heather navy crewneck t-shirt. No gray hair. " + studio("soft sage green"),
        PORTRAIT,
    ),
    "med-ghrh": (
        "A white American woman around 48 with a sleek brown bob, sitting on a simple wooden stool, one foot up on the rung, forearm resting on her knee, "
        "glancing to the side with a calm, quiet smile. Relaxed cream linen shirt. No gray hair. " + studio("pale aqua"),
        PORTRAIT,
    ),
    "med-coenzyme": (
        "A Black American woman around 40 with natural hair in a low bun, eyes softly closed, chin slightly lifted, one hand resting lightly on her collarbone, "
        "a serene, private half-smile. Simple white tank top. " + studio("warm light sand beige"),
        PORTRAIT,
    ),
    "med-hormones": (
        "A white American woman around 50 with shoulder-length honey-brown hair, tucking a strand of hair behind her ear with one hand, "
        "head tilted slightly, gentle warm smile toward the camera. Soft dusty-blue blouse. No gray hair. " + studio("dusty blue-gray"),
        PORTRAIT,
    ),
    "med-5ari": (
        "A white American man around 38 with thick wavy brown hair, running one hand back through his hair mid-laugh, looking down and to the side. "
        "Soft white henley shirt. No gray hair. " + studio("light mint"),
        PORTRAIT,
    ),
    "med-retinoid": (
        "A white American woman around 35 with dark hair pulled back, fresh natural skin, lightly touching her cheek with her fingertips, "
        "looking straight into the camera with a soft, confident expression. Bare shoulders with a simple white top. " + studio("soft periwinkle blue"),
        PORTRAIT,
    ),
    "med-pde5": (
        "A white American man around 46 with short brown hair and a neat short beard, hands in his trouser pockets, shoulders relaxed, "
        "a quietly confident, warm smile. Deep navy knit sweater. No gray hair. " + studio("light slate blue"),
        PORTRAIT,
    ),
    "cut-phone": (
        "Close-up of a woman's hand holding a modern smartphone upright, the screen facing the camera straight on, the screen completely plain white and blank with no text or icons. Natural short nails, a soft cream knit sleeve at the wrist. The phone is vertical and centered, the hand rising from the bottom of the frame. Isolated on a plain, flat, evenly lit light gray studio background with no gradient, no props and no shadow on the background. Soft even studio lighting, crisp focus on the subject, photorealistic.",
        PORTRAIT,
    ),
    "cut-doctor": (
        'A white American female doctor around 45 with shoulder-length brown hair, a white coat over a soft navy top, a stethoscope around her neck, arms loosely crossed, a warm, approachable smile, body in a slight three-quarter turn. Framed from the waist up and centered. No gray hair. Isolated on a plain, flat, evenly lit light gray studio background with no gradient, no props and no shadow on the background. Soft even studio lighting, crisp focus on the subject, photorealistic.',
        PORTRAIT,
    ),
    "skin-bath": (
        'Premium skincare product photography backdrop with no product in it. The near foreground is an empty pale travertine bathroom counter that fills the bottom 40 percent of the frame, with a clear, empty spot in the center of the surface where a product would stand; nothing is placed on it. Camera at surface height looking straight on, 85mm lens at f/1.8: the background, an empty, bright bathroom wall with a round mirror, a folded white towel and a small green plant (the room is completely empty, no person anywhere in the frame), falls into a soft, creamy blur. Soft morning daylight from the left, calm airy palette of soft whites, pale blue and muted sage. No people, no products, no bottles, no jars, no text, no logos.',
        "1024x1280",
    ),
    "skin-bedroom": (
        'Premium skincare product photography backdrop with no product in it. The near foreground is an empty light oak bedside table that fills the bottom 40 percent of the frame, with a clear, empty spot in the center of the surface where a product would stand; nothing is placed on it. Camera at surface height looking straight on, 85mm lens at f/1.8: the background, a calm bedroom with soft white linen bedding and a window with sheer curtains, falls into a soft, creamy blur. Soft morning daylight from the left, calm airy palette of soft whites, pale blue and muted sage. No people, no products, no bottles, no jars, no text, no logos.',
        "1024x1280",
    ),
    "skin-kitchen": (
        'Premium skincare product photography backdrop with no product in it. The near foreground is an empty white marble kitchen counter that fills the bottom 40 percent of the frame, with a clear, empty spot in the center of the surface where a product would stand; nothing is placed on it. Camera at surface height looking straight on, 85mm lens at f/1.8: the background, a bright kitchen with pale sage cabinets and a vase of eucalyptus, falls into a soft, creamy blur. Soft morning daylight from the left, calm airy palette of soft whites, pale blue and muted sage. No people, no products, no bottles, no jars, no text, no logos.',
        "1024x1280",
    ),
    "cut-phone2": (
        "Close-up of a woman's hand holding the latest iPhone Pro upright and perfectly straight, the screen facing the camera head-on with no tilt and no rotation. Modern design: very thin, even black bezels, softly rounded corners, a small Dynamic Island pill at the top center of the screen, a natural titanium frame. The whole screen shows one solid, flat, pure bright green color edge to edge, with no reflections, no icons and no interface. Natural short nails, a soft cream knit sleeve at the wrist. The phone fills the upper two thirds of the frame, the hand rising from the bottom. Isolated on a plain, flat, evenly lit light gray studio background with no gradient, no props and no shadow on the background. Soft even studio lighting, crisp focus on the subject, photorealistic.",
        PORTRAIT,
    ),
    "cut-pharmacist": (
        'A friendly white American male pharmacist around 40 with short brown hair and a neat short beard, a crisp white pharmacy coat over a navy shirt, holding a small closed shipping box with both hands at chest height as if handing it over, warm genuine smile, body in a slight three-quarter turn. The box is plain white cardboard, completely plain, with no text, no label, no logo and no printing of any kind. Framed from the waist up and centered. No gray hair. Isolated on a plain, flat, evenly lit light gray studio background with no gradient, no props and no shadow on the background. Soft even studio lighting, crisp focus on the subject, photorealistic.',
        PORTRAIT,
    ),
    "cut-compounding": (
        'A white American female pharmacist around 38 with dark-blonde hair tied back, a white lab coat and light blue nitrile gloves, holding a white porcelain mortar and pestle at chest height and gently grinding, calm focused expression looking down at it. Framed from the waist up and centered. Isolated on a plain, flat, evenly lit light gray studio background with no gradient, no props and no shadow on the background. Soft even studio lighting, crisp focus on the subject, photorealistic.',
        PORTRAIT,
    ),
    "cut-commercial": (
        'A white American male pharmacist around 48 with short dark hair and glasses, a white pharmacy coat over a light blue shirt, holding a sealed medicine carton in one hand and reading its side with a slight smile. The carton is plain white, completely plain, with no text, no label, no logo and no printing of any kind. Framed from the waist up and centered. No gray hair. Isolated on a plain, flat, evenly lit light gray studio background with no gradient, no props and no shadow on the background. Soft even studio lighting, crisp focus on the subject, photorealistic.',
        PORTRAIT,
    ),
    "cut-labeled": (
        "A white American woman around 40 with wavy light-brown hair and a soft oatmeal knit sweater, holding a small matte navy-blue prescription bottle with a white ridged cap in both hands near her chest, looking down at it and reading it with a soft smile. The bottle's label faces away from the camera, so no text is visible. Framed from the waist up and centered. No gray hair. Isolated on a plain, flat, evenly lit light gray studio background with no gradient, no props and no shadow on the background. Soft even studio lighting, crisp focus on the subject, photorealistic.",
        PORTRAIT,
    ),
    "shot-tube": (
        'Premium skincare product photograph. A single squeeze tube standing upright on its cap: matte deep navy blue body, a glossy white flip-top cap at the bottom, a thin teal ring between body and cap, a flat crimped seal at the top, completely plain, with no text, no label, no logo and no printing of any kind. It stands alone, exactly in the horizontal center of the frame, its base at about 78 percent of the frame height, the product filling about 38 percent of the frame height. Camera at eye level with the product, straight on, 85mm lens at f/1.8, the product tack-sharp with realistic soft reflections. It stands on a pale travertine bathroom counter; behind it, a bright bathroom wall with a round mirror, a folded white towel and a small green plant falls into a soft, creamy blur. Soft morning daylight from the left with a gentle natural shadow falling to the right. Calm, airy palette of soft whites, pale blue and muted sage. No people, no other products, no text anywhere.',
        "1024x1280",
    ),
    "shot-jar": (
        'Premium skincare product photograph. A single low, wide cosmetic jar: matte deep navy blue body, a brushed stainless steel screw lid, a thin teal ring where the lid meets the jar, completely plain, with no text, no label, no logo and no printing of any kind. It stands alone, exactly in the horizontal center of the frame, its base at about 78 percent of the frame height, the product filling about 38 percent of the frame height. Camera at eye level with the product, straight on, 85mm lens at f/1.8, the product tack-sharp with realistic soft reflections. It stands on a light oak bedside table; behind it, a calm bedroom with soft white linen bedding and a window with sheer curtains falls into a soft, creamy blur. Soft morning daylight from the left with a gentle natural shadow falling to the right. Calm, airy palette of soft whites, pale blue and muted sage. No people, no other products, no text anywhere.',
        "1024x1280",
    ),
    "shot-pump": (
        'Premium skincare product photograph. A single slim, tall cylindrical pump bottle: matte deep navy blue body, a white pump head with a short spout, a thin teal ring just under the pump, completely plain, with no text, no label, no logo and no printing of any kind. It stands alone, exactly in the horizontal center of the frame, its base at about 78 percent of the frame height, the product filling about 38 percent of the frame height. Camera at eye level with the product, straight on, 85mm lens at f/1.8, the product tack-sharp with realistic soft reflections. It stands on a white marble kitchen counter; behind it, a bright kitchen with pale sage cabinets and a vase of eucalyptus falls into a soft, creamy blur. Soft morning daylight from the left with a gentle natural shadow falling to the right. Calm, airy palette of soft whites, pale blue and muted sage. No people, no other products, no text anywhere.',
        "1024x1280",
    ),
    "cut-phone3": (
        'A modern iPhone Pro held perfectly upright and straight, the screen facing the camera head-on with no tilt and no rotation. Only a little of one hand is visible: it rises straight up from the bottom edge of the frame, the thumb and fingertips lightly gripping the lower sides of the phone, the wrist cut off by the bottom edge. The phone is centered and fills about 80 percent of the frame height. Very thin, even black bezels, softly rounded corners, a small Dynamic Island pill at the top center, a natural titanium frame. The whole screen shows one solid, flat, pure bright green color edge to edge, with no reflections, no icons and no interface. Isolated on a plain, flat, evenly lit light gray studio background with no gradient, no props and no shadow on the background. Soft even studio lighting, crisp focus on the subject, photorealistic.',
        PORTRAIT,
    ),
    "cut-box-stool": (
        'A small round light oak stool with a plain white shipping box standing on its seat, the lid flaps open. Inside, resting on soft white tissue paper, a small matte deep navy blue vial with a teal flip-off cap and a small matte deep navy blue tablet bottle with a white ridged cap stand upright, both completely plain, with no text, no label, no logo and no printing of any kind; the box is also completely plain, with no text, no label, no logo and no printing of any kind. Camera just slightly above the box, looking a little down so the products inside are clearly visible. The whole stool is in frame, centered. Isolated on a plain, flat, evenly lit light gray studio background with no gradient, no props and no shadow on the background. Soft even studio lighting, crisp focus on the subject, photorealistic.',
        PORTRAIT,
    ),
    "cut-mortar": (
        'Still life: a white porcelain mortar and pestle holding a little fine white powder, with a small clear glass beaker and a slim stainless steel measuring spatula beside it, all arranged on a small round white marble slab. Camera slightly above, three-quarter view, the group centered. Nothing else in the scene, no text anywhere. Isolated on a plain, flat, evenly lit light gray studio background with no gradient, no props and no shadow on the background. Soft even studio lighting, crisp focus on the subject, photorealistic.',
        PORTRAIT,
    ),
    "cut-cartons": (
        'Still life: a neat stack of five identical sealed white medicine cartons, very slightly offset from each other, with a silver foil blister strip of white tablets leaning against the stack. Everything is completely plain, with no text, no label, no logo and no printing of any kind. Camera at a low three-quarter angle, the group centered. Nothing else in the scene. Isolated on a plain, flat, evenly lit light gray studio background with no gradient, no props and no shadow on the background. Soft even studio lighting, crisp focus on the subject, photorealistic.',
        PORTRAIT,
    ),
    "cut-woman-bottle": (
        "A beautiful white American woman around 40 with long, soft wavy light-brown hair, wearing a cream knit sweater and light blue jeans, sitting on a simple light oak stool with one knee drawn up and her forearm resting on it, relaxed and at home. She holds a small matte navy blue prescription bottle with a white ridged cap in that hand and glances at it with a warm, easy smile. The bottle's label faces away from the camera, so no text is visible. Framed from the hips up, centered. No gray hair. Isolated on a plain, flat, evenly lit light gray studio background with no gradient, no props and no shadow on the background. Soft even studio lighting, crisp focus on the subject, photorealistic.",
        PORTRAIT,
    ),
    "card-compounded": (
        'A white American woman around 42 with shoulder-length brown hair, in a loose white linen shirt, standing on a sunlit balcony against a soft blue morning sky, eyes softly closed and face tilted up to the sun, a calm smile, a light breeze in her hair. Framed from the waist up. No gray hair. Natural, candid lifestyle photograph, soft natural light, calm airy palette of soft blues and warm neutrals, 50mm lens, gentle shallow depth of field, photorealistic. Vertical frame: the top quarter is open and simple for a headline, the person sits in the middle of the frame, the lower part is soft and uncluttered. Nothing in the hands, no products, no bottles, no phones, no text, no logos.',
        PORTRAIT,
    ),
    "card-labeled": (
        'A white American woman around 45 with long wavy honey-brown hair, in a soft cream knit sweater, sitting on a linen sofa by a bright window at home, knees drawn up, arms loosely around them, laughing warmly while looking off to the side. Framed from the knees up. No gray hair. Natural, candid lifestyle photograph, soft natural light, calm airy palette of soft blues and warm neutrals, 50mm lens, gentle shallow depth of field, photorealistic. Vertical frame: the top quarter is open and simple for a headline, the person sits in the middle of the frame, the lower part is soft and uncluttered. Nothing in the hands, no products, no bottles, no phones, no text, no logos.',
        PORTRAIT,
    ),
    "card-commercial": (
        'A white American man around 45 with short dark-blond hair and light stubble, in a navy crewneck sweater, walking along a quiet tree-lined path in a park in soft late-afternoon light, relaxed easy smile, hands in his pockets, the background trees softly blurred. Framed from the waist up. No gray hair. Natural, candid lifestyle photograph, soft natural light, calm airy palette of soft blues and warm neutrals, 50mm lens, gentle shallow depth of field, photorealistic. Vertical frame: the top quarter is open and simple for a headline, the person sits in the middle of the frame, the lower part is soft and uncluttered. Nothing in the hands, no products, no bottles, no phones, no text, no logos.',
        PORTRAIT,
    ),
    "hero-tennis": (
        'A beautiful white American woman around 38 with a high brown ponytail, wearing a coral sleeveless tennis dress, standing still on a blue hard tennis court in a relaxed, confident pose: one hand resting on her hip, the other lifting her ponytail, a warm smile looking up toward the camera. High camera angle: the photographer stands on a ladder above her and looks down at about 40 degrees, so the entire background behind her is the flat blue hard-court surface with one crisp white court line; no fence, no net, no sky, no horizon visible. Close framing from the knees up so she fills most of the frame height. Bright late-morning sun casting a clean shadow on the court. Wide 16:9 frame with the person exactly in the horizontal center. Natural, photorealistic, premium campaign photography, 50mm lens. Nothing in the hands, no racket, no ball, no products, no text, no logos.',
        "1536x864",
    ),
    "hero-sky": (
        'A white American man around 45 with short dark-blond hair and light stubble, in a navy crewneck t-shirt, standing still with his hands loosely clasped behind his head, a relaxed, warm smile looking slightly off camera. Camera low, looking up slightly, placed a little to the right of center so his body turns slightly across the frame; framed from the waist up so he fills most of the frame height, against a clear blue sky with a few soft white clouds. Soft natural daylight. No gray hair. Wide 16:9 frame with the person exactly in the horizontal center. Natural, photorealistic, premium campaign photography, 50mm lens. Nothing in the hands, no racket, no ball, no products, no text, no logos.',
        "1536x864",
    ),
    # Areas of Care, bold editorial set (Dec 25): hard sun, deep contrast, detailed skin; 4:5 portrait.
    "care-weight": (
        'A happy white American woman around 40 with a healthy, average, athletic build and thick dark curly shoulder-length hair, caught mid-turn as she swings her head to the side, curls flying outward in frozen motion, eyes nearly closed, wide genuine laugh in profile. She wears a plain black ribbed high-neck sleeveless top that covers her whole torso. Framed from the waist up, centered, arms relaxed at her sides. Outdoors in late golden-hour light, a rim of warm sun on her hair and shoulder; the background is a softly blurred open field and distant trees with creamy bokeh. Hyper-detailed real skin: visible pores, fine lines, tiny vellus hairs, small freckles and natural uneven tone, with wet specular highlights; absolutely no smoothing, no beauty retouching, no waxy or plastic look. High-end editorial campaign photograph on a medium-format camera, razor-sharp focus on the subject, hard directional sunlight, deep rich shadows, strong contrast, saturated cinematic color, subtle film grain. No text, no letters, no logos, no watermark, no products, no border.',
        "1152x1440",
    ),
    "care-peptides": (
        'Extreme close-up of a white American woman around 38 lying on a beach, her cheek resting on the back of her own hand on golden sand, face tilted sideways and filling almost the whole frame, looking straight into the lens with calm, intense green-gray eyes. Wet dark-blonde strands fall across her forehead, fine sand grains and water droplets glisten on her cheekbone, nose and hand, one small plain gold hoop earring. Low, hard golden late-afternoon sun from the side, warm bronze and amber palette, blurred sand behind. Hyper-detailed real skin: visible pores, fine lines, tiny vellus hairs, small freckles and natural uneven tone, with wet specular highlights; absolutely no smoothing, no beauty retouching, no waxy or plastic look. High-end editorial campaign photograph on a medium-format camera, razor-sharp focus on the subject, hard directional sunlight, deep rich shadows, strong contrast, saturated cinematic color, subtle film grain. No text, no letters, no logos, no watermark, no products, no border.',
        "1152x1440",
    ),
    "care-hormone": (
        'Seen from slightly above, the camera looking gently down: a white American woman around 45 relaxing upright in a calm lake at sunset, in side profile facing left toward the light, water up to her shoulders. Her head is tilted back, chin raised, eyes softly closed, with a relaxed, blissful gentle smile, clearly enjoying the warm evening sun on her face. Wet dark-blonde hair is slicked back and trails into the water behind her; one hand lifts softly out of the water in front of her, droplets falling from her fingertips. She wears a modest dark navy swimsuit with wide shoulder straps; the rest of her body is hidden under dark, opaque water. Her head and shoulders are large in the lower right half of the frame, with golden rim light along her forehead, nose, lips and neck. Behind her the lake stretches to a low horizon near the top of the frame, where the orange sun is going down behind dark hills, its reflection making a glittering golden path on the ripples, and a flock of about ten birds flies across the glowing sky and low over the water, clearly visible in silhouette. Evening mood, deep amber and dark teal water. Hyper-detailed real skin: visible pores, fine lines, tiny vellus hairs, small freckles and natural uneven tone, with wet specular highlights; absolutely no smoothing, no beauty retouching, no waxy or plastic look. High-end editorial campaign photograph on a medium-format camera, razor-sharp focus on the subject, hard directional sunlight, deep rich shadows, strong contrast, saturated cinematic color, subtle film grain. No text, no letters, no logos, no watermark, no products, no border.',
        "1152x1440",
    ),
    "care-hair": (
        'A fit white American man around 42 standing under a rain shower in a dark slate-stone bathroom, seen from behind in a slight three-quarter angle and framed from the mid-back up, both hands pushing back through his thick, wet, dark-brown hair, elbows out, water streaming down his neck and shoulders, individual droplets frozen in the air, light steam. One hard shaft of cool light from the upper side rims his hair, arms and back against the near-black stone. Moody charcoal and steel-blue palette. Hyper-detailed real skin: visible pores, fine lines, tiny vellus hairs, small freckles and natural uneven tone, with wet specular highlights; absolutely no smoothing, no beauty retouching, no waxy or plastic look. High-end editorial campaign photograph on a medium-format camera, razor-sharp focus on the subject, hard directional light, deep rich shadows, strong contrast, saturated cinematic color, subtle film grain. No text, no letters, no logos, no watermark, no products, no border.',
        "1152x1440",
    ),
    "care-skin": (
        'Extreme close-up portrait of a white American woman around 36, face turned three-quarters and filling the frame, looking away past the camera with clear light-blue eyes, lips slightly parted, wind blowing thin strands of light-brown hair across her face and casting fine shadows on her skin. Bare, dewy, glowing skin with freckles over the nose and cheeks and every pore visible on the cheek. Hard warm summer sunlight from the side, a small patch of deep blue sky blurred behind. Hyper-detailed real skin: visible pores, fine lines, tiny vellus hairs, small freckles and natural uneven tone, with wet specular highlights; absolutely no smoothing, no beauty retouching, no waxy or plastic look. High-end editorial campaign photograph on a medium-format camera, razor-sharp focus on the subject, hard directional sunlight, deep rich shadows, strong contrast, saturated cinematic color, subtle film grain. No text, no letters, no logos, no watermark, no products, no border.',
        "1152x1440",
    ),
    "care-sexual": (
        'An intimate, tender moment between a white American couple in their early forties standing on a seaside promenade at blue hour, foreheads touching, eyes closed, faces close but not kissing. The man, on the right, has short dark hair and light stubble and wears a white linen shirt with rolled sleeves; the woman, on the left, has long dark-brown hair and wears a simple charcoal slip dress, her hand resting on the back of his neck. Both fully clothed. Framed from the chest up in profile, close and filling the frame. Overcast dusky blue-gray sky with a few warm out-of-focus street lights and dark sea behind; low, moody, cinematic light with a soft warm glow on their faces. Hyper-detailed real skin: visible pores, fine lines, tiny vellus hairs, small freckles and natural uneven tone, with wet specular highlights; absolutely no smoothing, no beauty retouching, no waxy or plastic look. High-end editorial campaign photograph on a medium-format camera, razor-sharp focus on the subject, low cinematic evening light, deep rich shadows, strong contrast, saturated cinematic color, subtle film grain. No text, no letters, no logos, no watermark, no products, no border.',
        "1152x1440",
    ),
    # Areas of Care v2 (Dec 25): matched to the reference poses, one warm palette for the whole set.
    "care-weight-2": (
        'Waist-up and hip-up portrait of a fit white American woman around 35, body facing the camera straight on, arms hanging loose at her sides, head turned fully to the right of the frame so her face is in profile, eyes lowered, big natural smile. Her voluminous dark curly hair is caught mid-swing, flying out wide on both sides of her head. She wears a cropped black ribbed high-neck sleeveless top that ends just below the bust and black training leggings with the waistband visible at the bottom of the frame; her toned, natural bare midriff is fully visible and glistens with fine beads of sweat. Framed from the top of her hair to her hips, centered. Outdoors at dusk: the background is very dark brown, almost black, completely out of focus, with only a few soft amber and golden foliage bokeh shapes on the left. Low warm golden sun from the right lights her skin and rims her curls. Real human skin in fine detail: visible pores, tiny hairs, faint lines, natural moles and uneven tone, with crisp wet highlights; no smoothing, no retouching, not waxy. Warm palette only: gold, bronze, cream and deep brown, no blue or gray cast. High-contrast editorial photograph, 85mm lens, sharp focus on the subject, creamy background blur, fine film grain. No text, no logos, no watermark, no border.',
        "1024x1280",
    ),
    "care-peptides-2": (
        'A white American woman around 30 with slicked-back wet hair, strong natural brows, light freckles and full lips, her body turned away from the camera with her back and near shoulder toward us, looking back over that shoulder straight into the lens, chin close to the shoulder, calm intense gaze. Her head is in the upper half of the frame, turned three-quarters to the left; her wet hair falls long down her back on the right. The thin strap of a ribbed cream camisole is visible on her shoulder. Close framing from the top of her head to the upper back. Directly above her head at the top of the frame hangs a rectangular red-light therapy panel with rows of glowing red LEDs. Pure black background. Deep red light glows on her hair, forehead and shoulder edges, while soft warm neutral light keeps her face in natural skin tone; glossy, dewy, glowing skin with bright highlights on the forehead, nose, cheekbone and shoulder. Real human skin in fine detail: visible pores, tiny hairs, faint lines, natural moles and uneven tone, with crisp wet highlights; no smoothing, no retouching, not waxy. Warm palette only: gold, bronze, cream and deep brown, no blue or gray cast. High-contrast editorial photograph, 85mm lens, sharp focus on the subject, creamy background blur, fine film grain. No text, no logos, no watermark, no border.',
        "1024x1280",
    ),
    "care-hormone-2": (
        'A white American woman around 35 floating on her back in calm open water at sunset, camera at water level, seen in side profile: only her head and neck are above the surface, positioned in the lower right of the frame, chin and face tilted up toward the sky and pointing left, eyes closed, lips softly parted, peaceful. Her wet dark hair is slicked back flat and meets the water behind her head. Her arms and the rest of her body are completely hidden under dark opaque water: no arms, no hands and no other body parts are visible anywhere. The head fills about one third of the frame width. The horizon with low dark hills runs across the upper quarter of the frame, a small bright sun sits just above it on the upper left, its golden reflection running down the ripples toward her. Warm orange light edges her chin, throat and nose, water droplets on her skin. A few small birds fly in silhouette in the orange sky, and three or four small white blossoms float on the water near her. Real human skin in fine detail: visible pores, tiny hairs, faint lines, natural moles and uneven tone, with crisp wet highlights; no smoothing, no retouching, not waxy. Warm palette only: gold, bronze, cream and deep brown, no blue or gray cast. High-contrast editorial photograph, 85mm lens, sharp focus on the subject, creamy background blur, fine film grain. No text, no logos, no watermark, no border.',
        "1024x1280",
    ),
    "care-hair-2": (
        'A white American woman around 35 in a luxurious spa-like bathroom, seen from directly behind, framed from the shoulder blades up, standing under a brushed-brass rain shower with both hands raised to her head, elbows out wide, fingers running through her long, thick, wet dark-brown hair, which falls straight down the middle of her back. Water streams through her hair and over her shoulders, droplets sparkling in the air. Walls of warm honey-colored travertine and a softly blurred brass fixture; golden sunlight enters from a window on the left, cutting through light steam and casting warm shadows across the stone. Elegant, tasteful, calm. Real human skin in fine detail: visible pores, tiny hairs, faint lines, natural moles and uneven tone, with crisp wet highlights; no smoothing, no retouching, not waxy. Warm palette only: gold, bronze, cream and deep brown, no blue or gray cast. High-contrast editorial photograph, 85mm lens, sharp focus on the subject, creamy background blur, fine film grain. No text, no logos, no watermark, no border.',
        "1024x1280",
    ),
    "care-sexual-2": (
        "A white American couple in their late thirties in a close embrace, framed from the waist up and filling the frame. The man is on the right, body in three-quarter view facing left, head bent down in profile, forehead resting against the woman's forehead, eyes closed, short dark tousled hair, light stubble, a cream-white linen shirt with the top buttons open and sleeves rolled. The woman is on the left, leaning slightly back in his arms with her face tilted up to him in profile, eyes closed, lips softly parted but not kissing, long wavy dark-brown hair falling behind her shoulder. Her far arm reaches up around him with her hand on the back of his neck; her other hand rests flat on his chest on the shirt. His arm wraps around her waist. She wears a simple taupe slip dress with thin straps. Indoors against a plain warm cream plaster wall, with soft slanted window light throwing blurred window-frame shadows across the wall and over his shirt. Quiet, tender, golden morning light, muted beige and cream tones. Real human skin in fine detail: visible pores, tiny hairs, faint lines, natural moles and uneven tone, with crisp wet highlights; no smoothing, no retouching, not waxy. Warm palette only: gold, bronze, cream and deep brown, no blue or gray cast. High-contrast editorial photograph, 85mm lens, sharp focus on the subject, creamy background blur, fine film grain. No text, no logos, no watermark, no border.",
        "1024x1280",
    ),
    "care-skin-2": (
        'Extreme close-up of a white American woman around 28, face filling the frame, seen from slightly below, head turned three-quarters to the left of the frame and gazing up and away to the left with pale gray-green eyes, full lips slightly parted showing the edge of her teeth. Wind blows many long strands of golden-brown hair from the right across her forehead, eye, nose and mouth, some sharp and some blurred in the foreground. Hard low golden summer sunlight from the left; the hair throws thin, crisp shadows across her cheek and nose, and half of her face falls into warm shadow. Freckles, glowing cheekbone, glossy chin and lips, very detailed pore texture on the cheek and chin. Blurred warm brown background with a tiny muted hint of sky in the top left corner. Real human skin in fine detail: visible pores, tiny hairs, faint lines, natural moles and uneven tone, with crisp wet highlights; no smoothing, no retouching, not waxy. Warm palette only: gold, bronze, cream and deep brown, no blue or gray cast. High-contrast editorial photograph, 85mm lens, sharp focus on the subject, creamy background blur, fine film grain. No text, no logos, no watermark, no border.',
        "1024x1280",
    ),
    "care-gold-2": (
        'Extreme close-up of a white American woman around 30 lying on golden sand, her cheek resting on the back of her flat hand, head tilted sideways so her forehead is at the left and her chin at the right, face filling most of the frame, looking straight into the lens with calm green eyes, lips closed. Messy wet dark-brown hair falls in thin strands across her forehead and over one eye. Her skin is bronzed and covered in a fine sparkle of golden sand grains, brightest on the cheekbone, nose and upper lip. Chunky gold hoop earring, thick gold chain necklace, a twisted gold ring and stacked gold rope bracelets on the wrist in the lower right. Sand grains cling to her hand. Low hard golden-hour sun from the upper right with deep warm shadows, blurred sand behind. Real human skin in fine detail: visible pores, tiny hairs, faint lines, natural moles and uneven tone, with crisp wet highlights; no smoothing, no retouching, not waxy. Warm palette only: gold, bronze, cream and deep brown, no blue or gray cast. High-contrast editorial photograph, 85mm lens, sharp focus on the subject, creamy background blur, fine film grain. No text, no logos, no watermark, no border.',
        "1024x1280",
    ),
}

def generate(name: str) -> None:
    scene, size_param = JOBS[name]
    # The bold "care-" set carries its own high-contrast look; the soft TONE would flatten it.
    prompt = scene if name.startswith("care-") else f"{scene} {TONE}"
    body = json.dumps({
        "model": MODEL,
        "prompt": prompt,
        "size": size_param,
        "response_format": "url",
        "watermark": False,
    }).encode()
    req = urllib.request.Request(ENDPOINT, data=body, headers={"Content-Type": "application/json", "Authorization": f"Bearer {KEY}"})
    try:
        with urllib.request.urlopen(req, timeout=300) as r:
            res = json.loads(r.read())
    except urllib.error.HTTPError as e:
        print(f"{name}: HTTP {e.code} {e.read().decode()[:400]}")
        return
    if "data" not in res or not res["data"]:
        print(f"{name}: no image returned: {json.dumps(res)[:400]}")
        return
    OUT.mkdir(parents=True, exist_ok=True)
    dest = OUT / f"{name}.jpg"
    urllib.request.urlretrieve(res["data"][0]["url"], dest)
    used = (res.get("usage") or {}).get("generated_images", 1)
    size = res["data"][0].get("size", "?")
    print(f"{name}: saved {dest.name} ({size}), credits {used}")
    # The running log is ../image-credits.md; update its table and total after each batch.
    print(f"LOG {datetime.date.today()} | {name} | {size} | {used}")


if __name__ == "__main__":
    for job in sys.argv[1:]:
        generate(job)
