# Moon phase art

The eight greyscale moon phase images (`MoonNew`, `MoonWaxingCrescent`, `MoonFirstQuarter`,
`MoonWaxingGibbous`, `MoonFull`, `MoonWaningGibbous`, `MoonLastQuarter`, `MoonWaningCrescent`)
are NASA moon phase art, copied from the Fugitive Ground iOS app so the web time card
matches the app. The web card picks the image for today's phase with SunCalc's
`getMoonIllumination`, using the same bucketing as the app: `round(phase * 8) % 8`.
