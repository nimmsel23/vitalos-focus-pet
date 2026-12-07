# Focus Pet

Focus Pet is a standalone VitalOS product offer for people who want to spend less time scrolling and make more room for their wellbeing. It helps clients protect time for movement, nourishment, recovery, and prevention by turning a commitment they choose into a timely phone intervention.

Pip is the character they care for. Pip lives in a handheld-style room, appears when the client opens an app they chose to pause, and reacts when they follow through. A completed workout earns a victory hop. On a rest day, Pip can nap. Brainrot inspired the combination of a pet and an interruption. Focus Pet connects that moment to an action the client can take for their own wellbeing.

The initial offer is **Instagram after training**. Focus Pet owns the pet, the rule, and the interruption experience. The VitalOS Shell provides the existing workout flow and completion signal. The first tester will try a sideloaded debug build of VitalOS Focus Pet.

## Product source and Gitlinks

VitalOS and VitalOS Focus Pet are separate products. The base product publishes from VitalOS `prod/`. This repository owns the Focus Pet experience and will own its Android integration and build configuration.

This downstream branch is linked from the VitalOS checkout at `focus-pet/`. Its `upstream/` Gitlink pins a published VitalOS commit. Run `git submodule update --init --recursive` from the downstream checkout to populate the pinned source. Review and commit upstream pin changes here before bumping the downstream pin in VitalOS. Use upstream `prod/` as the source for any shared packaging files the Focus Pet build needs.

## First client trial

Choose one Android app, such as Instagram, and the days on which it should wait until after training.

- Opening the chosen app before training brings up Pip with **Start workout**, **Skip today**, and **Back**.
- A completed Fitness session on the phone releases the restriction for the local day. **Skip today** releases it too, including on an unplanned rest day.
- Pip celebrates the completed session. Choosing to skip keeps the tone friendly.
- Smart Log may help record training after client confirmation. An AI draft alone has no effect on access.

In the trial, check whether clients understand why Pip appears, can reach their workout in one tap, and feel comfortable choosing a rest day. On Android, verify that completion releases the rule offline and that the rule behaves correctly after midnight, an app restart, or permission revocation.

## Continue from the prototype

1. **Keep Pip in the interruption.** The Instagram dialog shows Pip, with the line “We lifting or scrolling?”, plus **Start workout**, **Skip today**, and **Back**. A finished demo workout plays the victory hop. **Skip today** puts Pip down for a nap and marks a rest day. While the workout is still open, Pip wilts. Eat, Rest, and Prevent change how Pip is looked after, and they never release Instagram. The Fitness login console stays in Fitness.
   The streak is a separate daily habit. One real care keeps it, including a small act on a low day. As the day passes with nothing done, the launcher icon and Pip go from annoyed to angry. A missed morning breaks the streak and Pip is sick. The demo starts at 1500 so the loss is visible.
   Pip stays the same fleck. Loose pixels hang until a workout gives him weight and he sits on the ground. Scrolling and a late day pull pixels upward. Eat, Rest, and Prevent each pin one cluster. The face barely moves, so he stays recognizable.
2. **Confirm the pilot Shell origin.** Build a separate sideloaded debug APK with its own Android application ID. It should open the VitalOS Shell the tester already uses. Verify that URL and account before wiring the launcher. The [existing TWA configuration](./upstream/prod/platforms/fitness-twa/apps.json) points `at.vitalos.twa`, Fuel, 6Pack, and Skills at the Store Product Shell on `vitalos-prod.web.app`.
3. **Connect a saved workout to the Android rule.** Trace Fitness’s normal completion flow and verify which event confirms a saved session. Pass the minimum completion state into the pilot package. Its native Android component handles the opt-in Instagram intervention and local-day release while the Shell supplies the workout flow. Test permission setup, workout return, offline release, and **Skip today** on the test device. The pilot has its own build and sideload path. The current Store app and TWA release configs are outside this pilot.

The first slice is complete when a client can set one rule, encounter Pip when opening the chosen app, finish a real workout, and open the app again that day.
