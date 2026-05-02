import React, { useState } from 'react';
import { showXpAlert } from '../../os/alertStore';

const SetupApp: React.FC = () => {
  const [step, setStep] = useState(1);

  return (
    <div className="w-full h-full bg-[#ece9d8] flex flex-col font-sans select-none overflow-hidden">
      {/* Top Banner */}
      <div className="bg-[#114ba2] text-white p-3 flex items-center justify-between border-b border-[#003399]">
        <div>
          <h1 className="text-sm font-bold text-white">Windows Setup Wizard</h1>
          <p className="text-[10px] text-blue-100">Step {step} of 3</p>
        </div>
        <img src="/icons/setup.exe.ico" alt="Setup" className="w-8 h-8 object-contain" />
      </div>

      {/* Main wizard content */}
      <div className="flex-1 p-4 bg-[#f4f2e8] flex flex-col justify-between overflow-auto">
        {step === 1 && (
          <div className="flex flex-col gap-2">
            <h2 className="text-sm font-bold text-blue-900 mb-1">Welcome to Windows XP Setup</h2>
            <p className="text-xs text-gray-700 leading-normal">
              This setup program prepares Windows XP to run on your computer.
            </p>
            <div className="p-3 border border-gray-300 bg-white rounded mt-2">
              <ul className="list-disc list-inside text-xs text-gray-600 flex flex-col gap-1">
                <li>To start the setup process, click Next.</li>
                <li>To quit Setup without installing anything, click Cancel.</li>
              </ul>
            </div>
          </div>
        )}

        {step === 2 && (
          <div className="flex flex-col gap-2">
            <h2 className="text-sm font-bold text-blue-900 mb-1">Select Installation Folder</h2>
            <p className="text-xs text-gray-700 leading-normal">
              Please specify the directory on your hard drive where you want files to be installed.
            </p>
            <div className="flex items-center gap-2 mt-2">
              <label className="text-xs font-bold text-gray-600">Destination:</label>
              <input type="text" disabled value="C:\WINDOWS" className="flex-1 text-xs p-1 bg-white border border-gray-400 opacity-60 outline-none select-none" />
            </div>
            <p className="text-[10px] text-gray-500 leading-normal mt-1">
              Required disk space: 1.2 MB. Available disk space: 42.1 MB.
            </p>
          </div>
        )}

        {step === 3 && (
          <div className="flex flex-col gap-2">
            <h2 className="text-sm font-bold text-green-700 mb-1">Ready to Install!</h2>
            <p className="text-xs text-gray-700 leading-normal">
              The setup has successfully gathered all required parameters and is ready to install the system files.
            </p>
            <div className="mt-2 p-3 bg-white border border-green-200 rounded text-xs text-gray-600 leading-relaxed font-bold">
              ✓ Verified installation folder<br />
              ✓ Checked memory availability<br />
              ✓ Pre-computed target components
            </div>
          </div>
        )}

        {/* Action Buttons */}
        <div className="flex justify-end gap-2 mt-auto pt-3 border-t border-gray-300">
          {step > 1 && (
            <button 
              onClick={() => setStep(step - 1)}
              className="px-4 py-1.5 border border-gray-400 bg-[#ece9d8] hover:bg-gray-200 text-xs rounded select-none shadow-sm"
            >
              ◀ Back
            </button>
          )}
          {step < 3 ? (
            <button 
              onClick={() => setStep(step + 1)}
              className="px-4 py-1.5 border border-gray-400 bg-[#ece9d8] hover:bg-gray-200 text-xs font-bold rounded select-none shadow-sm"
            >
              Next ▶
            </button>
          ) : (
            <button 
              onClick={() => {
                showXpAlert('Installation Completed Successfully!');
                setStep(1);
              }}
              className="px-4 py-1.5 border border-gray-400 bg-green-100 hover:bg-green-200 text-xs font-bold rounded select-none shadow-sm text-green-800"
            >
              Finish
            </button>
          )}
        </div>
      </div>
    </div>
  );
};

export default SetupApp;
