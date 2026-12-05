import React, { useEffect, useState } from 'react';
import {
  formatHuf,
  formatUserErrorMessage,
  useConfigurator,
} from '../../context/ConfiguratorContext';

export const SummaryStep: React.FC = () => {
  const {
    options,
    engineOptionId,
    selectedOptionIds,
    evaluation,
    currentUser,
    savedConfigurations,
    loadedConfiguration,
    isLoadedConfigDirty,
    saveCurrentConfiguration,
    updateCurrentConfiguration,
    loadSavedConfiguration,
    removeSavedConfiguration,
  } = useConfigurator();

  const [configName, setConfigName] = useState<string>('');
  const [statusMessage, setStatusMessage] = useState<string | null>(null);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  const [isSaving, setIsSaving] = useState<boolean>(false);

  useEffect(() => {
    if (loadedConfiguration) {
      setConfigName(loadedConfiguration.name);
    }
  }, [loadedConfiguration]);

  const selectedEngine = options.find((o) => o.id === engineOptionId);
  const selectedItems = options.filter((o) => selectedOptionIds.includes(o.id));
  const isNameValid = configName.trim().length > 0;

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    setStatusMessage(null);
    setErrorMessage(null);

    if (evaluation && !evaluation.isValid) {
      setErrorMessage(
        `A konfiguráció nem menthető: ${evaluation.errors
          .map((err) => err.message)
          .join(' ')}`
      );
      return;
    }

    setIsSaving(true);
    try {
      const saved = await saveCurrentConfiguration(configName);
      setStatusMessage(
        `Sikeres mentés: „${saved.name}” (Mentett ár: ${formatHuf(saved.savedTotalPrice)}).`
      );
    } catch (err: unknown) {
      setErrorMessage(formatUserErrorMessage(err, 'Hiba történt a mentés során.'));
    } finally {
      setIsSaving(false);
    }
  };

  const handleUpdateLoaded = async () => {
    if (!loadedConfiguration) return;
    setStatusMessage(null);
    setErrorMessage(null);
    setIsSaving(true);
    try {
      const updated = await updateCurrentConfiguration(loadedConfiguration.id, configName);
      setStatusMessage(
        `Sikeres módosítás: „${updated.name}” (Új mentett ár: ${formatHuf(
          updated.savedTotalPrice
        )}).`
      );
    } catch (err: unknown) {
      setErrorMessage(formatUserErrorMessage(err, 'Hiba történt a módosítás során.'));
    } finally {
      setIsSaving(false);
    }
  };

  const handleLoadSaved = async (id: number) => {
    setStatusMessage(null);
    setErrorMessage(null);
    try {
      const loaded = await loadSavedConfiguration(id);
      setStatusMessage(`Konfiguráció visszatöltve: „${loaded.name}”.`);
    } catch (err: unknown) {
      setErrorMessage(
        formatUserErrorMessage(err, 'Hiba a mentett konfiguráció visszatöltésekor.')
      );
    }
  };

  const handleDeleteSaved = async (id: number, name: string) => {
    setStatusMessage(null);
    setErrorMessage(null);
    try {
      await removeSavedConfiguration(id);
      setStatusMessage(`A(z) „${name}” konfiguráció sikeresen törölve.`);
    } catch (err: unknown) {
      setErrorMessage(formatUserErrorMessage(err, 'Hiba a mentett konfiguráció törlésekor.'));
    }
  };

  return (
    <section className="space-y-6">
      <div>
        <h2 className="text-xl font-bold text-slate-900">5. Lépés: Összegzés és Mentés</h2>
        <p className="text-sm text-slate-600 mt-1">
          Tekintse át a kiválasztott opciókat és a végső árat, majd mentse el konfigurációját.
        </p>
      </div>

      {evaluation && !evaluation.isValid && (
        <div
          role="alert"
          className="rounded-xl bg-red-50 border-2 border-red-300 p-4 space-y-2 text-red-900"
        >
          <div className="text-sm font-extrabold flex items-center gap-2">
            <span>⛔ A konfiguráció jelenleg érvénytelen – a mentés nem engedélyezett!</span>
          </div>
          <ul className="list-disc list-inside text-xs text-red-800 space-y-1">
            {evaluation.errors.map((err, index) => (
              <li key={`${err.code}-${index}`}>{err.message}</li>
            ))}
          </ul>
          <p className="text-xs text-red-700 pt-1">
            Kérjük, oldja fel a fenti függőségi vagy kizárási ütközést az előző füleken a mentéshez!
          </p>
        </div>
      )}

      {/* Választott opciók és végső ár tételes összegzése */}
      <div className="bg-slate-50 rounded-xl border border-slate-200 p-4 space-y-3">
        <h3 className="text-sm font-bold text-slate-800">
          Kiválasztott opciók és tételes árkalkuláció
        </h3>
        <ul className="divide-y divide-slate-200 text-sm">
          {selectedEngine && (
            <li className="py-2 flex justify-between font-semibold text-slate-900">
              <span>Motor: {selectedEngine.name}</span>
              <span>{formatHuf(selectedEngine.price)}</span>
            </li>
          )}
          {selectedItems.map((item) => (
            <li key={item.id} className="py-2 flex justify-between text-slate-700">
              <span>{item.name}</span>
              <span className="font-medium">
                {item.price === 0 ? 'Alapárban (0 Ft)' : `+ ${formatHuf(item.price)}`}
              </span>
            </li>
          ))}
        </ul>

        {evaluation && (
          <div className="pt-3 border-t-2 border-slate-200 space-y-1 text-sm">
            {evaluation.discountAmount > 0 && (
              <div className="flex justify-between text-emerald-700 font-semibold">
                <span>Csomagkedvezmény ({evaluation.appliedDiscounts.join(', ')}):</span>
                <span>- {formatHuf(evaluation.discountAmount)}</span>
              </div>
            )}
            <div className="flex justify-between items-baseline pt-1">
              <span className="font-bold text-slate-900">Fizetendő végösszeg:</span>
              <span className="text-xl font-extrabold text-indigo-700">
                {formatHuf(evaluation.totalPrice)}
              </span>
            </div>
          </div>
        )}
      </div>

      {/* Konfiguráció mentése */}
      <div className="bg-white rounded-xl border border-slate-200 p-4 space-y-3">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <h3 className="text-sm font-bold text-slate-800">Konfiguráció mentése</h3>
          <span className="text-xs px-2 py-0.5 rounded bg-slate-100 text-slate-600">
            Aktív profil: {currentUser.displayName}
          </span>
        </div>

        <form onSubmit={handleSave} className="space-y-3">
          <div className="flex flex-col sm:flex-row gap-3">
            <input
              type="text"
              value={configName}
              onChange={(e) => setConfigName(e.target.value)}
              placeholder="Konfiguráció neve (pl. Saját Sport Konfiguráció)"
              className="flex-1 rounded-lg border border-slate-300 px-3.5 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500"
            />
            <button
              type="submit"
              disabled={!evaluation?.canSave || !isNameValid || currentUser.isGuest || isSaving}
              className={`px-4 py-2 rounded-lg text-sm font-bold transition-all ${
                evaluation?.canSave && isNameValid && !currentUser.isGuest && !isSaving
                  ? 'bg-indigo-600 text-white hover:bg-indigo-700 cursor-pointer'
                  : 'bg-slate-200 text-slate-500 cursor-not-allowed'
              }`}
            >
              {isSaving ? 'Mentés...' : 'Mentés újként'}
            </button>

            {loadedConfiguration && !currentUser.isGuest && (
              <button
                type="button"
                onClick={() => void handleUpdateLoaded()}
                disabled={!evaluation?.canSave || !isNameValid || isSaving}
                className={`px-4 py-2 rounded-lg text-sm font-bold transition-all ${
                  evaluation?.canSave && isNameValid && !isSaving
                    ? 'bg-emerald-600 text-white hover:bg-emerald-700 cursor-pointer'
                    : 'bg-slate-200 text-slate-500 cursor-not-allowed'
                }`}
              >
                Módosítás mentése
              </button>
            )}
          </div>

          {currentUser.isGuest && (
            <p className="text-xs text-slate-500">
              A mentéshez válasszon bejelentkezett profilt a fejlécben.
            </p>
          )}
        </form>

        {statusMessage && (
          <div
            role="status"
            className="text-xs bg-emerald-50 border border-emerald-300 text-emerald-900 rounded-lg p-3 font-medium"
          >
            ✓ {statusMessage}
          </div>
        )}

        {errorMessage && (
          <div
            role="alert"
            className="text-xs bg-red-50 border-2 border-red-300 text-red-900 rounded-lg p-3 font-semibold"
          >
            ❌ Hiba: {errorMessage}
          </div>
        )}
      </div>

      {/* Mentett konfigurációk */}
      <div className="bg-white rounded-xl border border-slate-200 p-4 space-y-4">
        <h3 className="text-sm font-bold text-slate-800">Mentett konfigurációk</h3>

        {loadedConfiguration && (
          <div className="text-xs bg-indigo-50 border border-indigo-200 text-indigo-900 rounded-lg p-3 flex flex-wrap items-center justify-between gap-2">
            <div>
              Betöltött mentés: <strong>{loadedConfiguration.name}</strong> | Mentéskori ár:{' '}
              <strong>{formatHuf(loadedConfiguration.savedTotalPrice)}</strong> | Visszatöltéskori
              ár:{' '}
              <strong>
                {formatHuf(
                  loadedConfiguration.currentEvaluation?.totalPrice ??
                    loadedConfiguration.savedTotalPrice
                )}
              </strong>{' '}
              | Jelenlegi ár:{' '}
              <strong>
                {formatHuf(evaluation?.totalPrice ?? loadedConfiguration.savedTotalPrice)}
              </strong>
            </div>
            <span
              className={`px-2 py-0.5 rounded font-bold text-[11px] ${
                isLoadedConfigDirty
                  ? 'bg-amber-200 text-amber-900'
                  : 'bg-emerald-200 text-emerald-900'
              }`}
            >
              {isLoadedConfigDirty ? 'Módosítva a betöltés óta' : 'Mentett állapot'}
            </span>
          </div>
        )}

        {currentUser.isGuest ? (
          <p className="text-xs text-slate-500 italic">
            Válasszon bejelentkezett profilt a fejlécben a mentett konfigurációk megtekintéséhez.
          </p>
        ) : savedConfigurations.length === 0 ? (
          <p className="text-xs text-slate-500 italic">
            Még nincs elmentett konfigurációja ({currentUser.displayName}).
          </p>
        ) : (
          <ul className="divide-y divide-slate-200 text-sm">
            {savedConfigurations.map((saved) => (
              <li
                key={saved.id}
                className="py-2.5 flex flex-wrap items-center justify-between gap-2"
              >
                <div>
                  <span className="font-bold text-slate-900">{saved.name}</span>
                  <span className="text-xs text-slate-500 ml-2">
                    (Mentett ár: {formatHuf(saved.savedTotalPrice)})
                  </span>
                </div>
                <div className="flex items-center gap-2">
                  <button
                    type="button"
                    onClick={() => void handleLoadSaved(saved.id)}
                    className="text-xs px-3 py-1 rounded bg-indigo-50 text-indigo-700 hover:bg-indigo-100 font-semibold cursor-pointer"
                  >
                    Visszatöltés
                  </button>
                  <button
                    type="button"
                    onClick={() => void handleDeleteSaved(saved.id, saved.name)}
                    className="text-xs px-3 py-1 rounded bg-red-50 text-red-700 hover:bg-red-100 font-semibold cursor-pointer"
                  >
                    Törlés
                  </button>
                </div>
              </li>
            ))}
          </ul>
        )}
      </div>
    </section>
  );
};
